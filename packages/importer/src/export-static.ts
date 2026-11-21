import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  buildDictionaryIndex,
  type CompactDetails,
  type DictionaryFile,
  decodeEntry,
  distinctExamples,
  ENTRIES_PER_DETAILS_FILE,
  encodeBinary,
  encodeDetails,
  encodeEntry,
  expressionsByWord,
  type FuriganaSegment,
  flattenComponents,
  furiganaSegments,
  type KanjiFile,
  katakanaToHiragana,
  type Lang,
  type StaticEntry,
  type StaticKanji,
  type StaticKanjiWord,
  type StaticSense,
  type StaticSentence,
  serializeDictionaryIndex,
} from "@kakehashi/core";
import { type Db, schema, strokePaths } from "@kakehashi/db";
import { asc, sql } from "drizzle-orm";

/** Words listed on each kanji page (same as the database version). */
const WORD_LIMIT = 12;
/** Expressions listed under each word (same as getEntry in @kakehashi/db). */
const EXPRESSION_LIMIT = 10;

/**
 * Reads the dictionary from Postgres and turns it into the static files the web app loads.
 * Field names and ordering match the database queries in @kakehashi/db (entry.ts, search.ts).
 */
export async function buildStaticData(
  db: Db,
  { sentencesPerEntry }: { sentencesPerEntry: number },
): Promise<{
  dictionary: DictionaryFile;
  index: ArrayBuffer;
  details: CompactDetails[];
  kanji: KanjiFile;
}> {
  const entryRows = await db
    .select({ id: schema.entries.id, rank: schema.entries.rank, jlpt: schema.entries.jlpt })
    .from(schema.entries)
    .orderBy(asc(schema.entries.id));
  const kanjiRows = await db
    .select()
    .from(schema.entryKanji)
    .orderBy(asc(schema.entryKanji.entryId), asc(schema.entryKanji.position));
  const readingRows = await db
    .select()
    .from(schema.entryReadings)
    .orderBy(asc(schema.entryReadings.entryId), asc(schema.entryReadings.position));
  const senseRows = await db
    .select()
    .from(schema.senses)
    .orderBy(asc(schema.senses.entryId), asc(schema.senses.position));
  const glossRows = await db
    .select()
    .from(schema.glosses)
    .orderBy(asc(schema.glosses.senseId), asc(schema.glosses.position));
  const sentenceRows = await db.execute<{
    entry_id: number;
    id: number;
    ja: string;
    en: string | null;
    fr: string | null;
    fr_model: string | null;
  }>(sql`
    SELECT entry_id, id, ja, en, fr, fr_model FROM (
      SELECT es.entry_id, s.id, s.ja, s.en, s.fr, s.fr_model,
        row_number() OVER (
          PARTITION BY es.entry_id
          ORDER BY es.verified DESC, (s.en IS NULL), length(s.ja), s.id
        ) AS rn
      FROM ${schema.entrySentences} es JOIN ${schema.sentences} s ON s.id = es.sentence_id
    ) t
    WHERE rn <= ${sentencesPerEntry * 4}
    ORDER BY entry_id, rn`);

  const frequencyRows = await db
    .select()
    .from(schema.entryFrequencies)
    .orderBy(asc(schema.entryFrequencies.entryId), asc(schema.entryFrequencies.source));

  // Readings of each kanji, for the words written with several kanji together.
  const kanjiReadingRows = await db
    .select({
      literal: schema.kanji.literal,
      on: schema.kanji.onReadings,
      kun: schema.kanji.kunReadings,
    })
    .from(schema.kanji);
  const readingsByLiteral = new Map(
    kanjiReadingRows.map((r) => [r.literal, [...r.on, ...r.kun]] as const),
  );

  // Where each kanji group's reading is, per written word and reading (JmdictFurigana).
  const furiganaRows = await db.select().from(schema.wordFurigana);
  const furiganaByWord = new Map(
    furiganaRows.map((r) => [`${r.kanji}|${r.reading}`, r.segments as FuriganaSegment[]] as const),
  );

  const kanjiByEntry = groupBy(kanjiRows, (k) => k.entryId);
  const frequenciesByEntry = groupBy(frequencyRows, (f) => f.entryId);
  const readingsByEntry = groupBy(readingRows, (r) => r.entryId);
  const sensesByEntry = groupBy(senseRows, (s) => s.entryId);
  const glossesBySense = groupBy(glossRows, (g) => g.senseId);
  // Several rows per entry are fetched: some repeat a translation, and are dropped here.
  const sentencesByEntry = groupBy(sentenceRows, (s) => s.entry_id);

  const partial: StaticEntry[] = entryRows.map((row) => {
    const senses: Record<Lang, StaticSense[]> = { en: [], fr: [] };
    for (const sense of sensesByEntry.get(row.id) ?? []) {
      const glosses = glossesBySense.get(sense.id) ?? [];
      if (glosses.length === 0) {
        // A sense without glosses (a Japanese definition only) is shown in English.
        senses.en.push({
          partsOfSpeech: sense.partsOfSpeech,
          fields: sense.fields,
          misc: sense.misc,
          info: sense.info,
          glosses: [],
          machineModel: null,
        });
        continue;
      }
      for (const lang of ["en", "fr"] as const) {
        const own = glosses.filter((g) => g.lang === lang);
        if (own.length === 0) continue;
        senses[lang].push({
          partsOfSpeech: sense.partsOfSpeech,
          fields: sense.fields,
          misc: sense.misc,
          info: sense.info,
          glosses: own.map((g) => g.text),
          machineModel: own[0]?.machineModel ?? null,
        });
      }
    }
    // A sense with only a Japanese note is left out once the language has glossed senses.
    for (const lang of ["en", "fr"] as const) {
      if (senses[lang].some((s) => s.glosses.length > 0)) {
        senses[lang] = senses[lang].filter((s) => s.glosses.length > 0);
      }
    }
    return {
      id: row.id,
      rank: row.rank,
      jlpt: row.jlpt,
      kanji: (kanjiByEntry.get(row.id) ?? []).map((k) => ({ text: k.text, info: k.info })),
      readings: (readingsByEntry.get(row.id) ?? []).map((r) => ({
        text: r.text,
        hiragana: r.hiragana,
        romaji: r.romaji,
        loose: r.loose,
        noKanji: r.noKanji,
        restrictTo: r.restrictTo,
      })),
      senses,
      sentences: distinctExamples(sentencesByEntry.get(row.id) ?? [], sentencesPerEntry).map(
        (s): StaticSentence => ({ id: s.id, ja: s.ja, en: s.en, fr: s.fr, frModel: s.fr_model }),
      ),
      furigana: furiganaFor(
        kanjiByEntry.get(row.id) ?? [],
        readingsByEntry.get(row.id) ?? [],
        furiganaByWord,
        readingsByLiteral,
      ),
      kanjiReadings: multiKanjiReadings(kanjiByEntry.get(row.id) ?? [], readingsByLiteral).map(
        (literal) => [literal, readingsByLiteral.get(literal) ?? []] as [string, string[]],
      ),
      frequencies: (frequenciesByEntry.get(row.id) ?? []).map((f) => ({
        source: f.source,
        rank: f.rank,
        usage: f.usage,
      })),
      expressions: [],
    };
  });
  const expressions = expressionsByWord(partial, EXPRESSION_LIMIT);
  const entries = partial.map((e) => ({ ...e, expressions: expressions.get(e.id) ?? [] }));

  const dictionary = { version: 6 as const, entries: entries.map(encodeEntry) };
  // The search index, built once here: the browser restores it instead of building it.
  const index = encodeBinary(
    serializeDictionaryIndex(buildDictionaryIndex(dictionary.entries.map(decodeEntry))),
  );
  return {
    dictionary,
    index,
    details: entries.map(encodeDetails),
    kanji: { version: 1, kanji: await buildKanji(db, entries) },
  };
}

/**
 * The furigana split of a word's headword when it has a group of several kanji (the only case the
 * split is needed for); null otherwise.
 */
function furiganaFor(
  kanjiRows: { text: string }[],
  readingRows: { text: string; hiragana: string; restrictTo: string[] }[],
  furiganaByWord: Map<string, FuriganaSegment[]>,
  readingsByLiteral: Map<string, readonly string[]>,
): FuriganaSegment[] | null {
  const main = kanjiRows[0]?.text;
  const shown = readingRows.find(
    (r) => r.restrictTo.length === 0 || (main !== undefined && r.restrictTo.includes(main)),
  );
  // Only written words with several kanji together can need the source: a single kanji, or kanji
  // separated by kana, already get their readings from their own readings.
  if (!main || !shown || !/[\p{Script=Han}々〆ヵヶ]{2}/u.test(main)) return null;
  const source = furiganaByWord.get(`${main}|${shown.hiragana}`);
  if (!source) return null;
  // The source is only stored where our own split (the one the web app shows without it) is
  // different.
  const ours = furiganaSegments(main, shown.text, (c) => readingsByLiteral.get(c) ?? []);
  const hiragana = (segments: FuriganaSegment[]) =>
    JSON.stringify(
      segments.map((x) => ({ text: x.text, reading: x.reading && katakanaToHiragana(x.reading) })),
    );
  const same = ours !== null && hiragana(ours) === hiragana(source);
  return same ? null : source;
}

/**
 * The readings of the kanji in a word written with several kanji together (手招く), so the web
 * app can give each kanji its own reading. Empty for other words.
 */
function multiKanjiReadings(
  kanjiRows: { text: string }[],
  readingsByLiteral: Map<string, readonly string[]>,
): string[] {
  const texts = kanjiRows.map((k) => k.text);
  if (!texts.some((t) => /[\p{Script=Han}々〆ヵヶ]{2,}/u.test(t))) return [];
  const literals = new Set(
    texts.flatMap((t) => [...t]).filter((c) => /[\p{Script=Han}々〆ヵヶ]/u.test(c)),
  );
  return [...literals].filter((c) => (readingsByLiteral.get(c)?.length ?? 0) > 0);
}

/** Kanji with their stroke order, components and the common words that use them. */
async function buildKanji(db: Db, entries: StaticEntry[]): Promise<StaticKanji[]> {
  const kanjiRows = await db.select().from(schema.kanji).orderBy(asc(schema.kanji.literal));
  const known = new Set(kanjiRows.map((k) => k.literal));

  // Words: entries whose first written form contains the kanji, most common first.
  const words = new Map<string, StaticKanjiWord[]>();
  for (const e of entries) {
    const first = e.kanji[0];
    const reading = e.readings[0];
    if (!first || !reading) continue;
    for (const literal of new Set(first.text)) {
      const list = words.get(literal) ?? [];
      if (list.length < WORD_LIMIT) {
        list.push({ id: e.id, text: first.text, reading: reading.text });
        words.set(literal, list);
      }
    }
  }

  return kanjiRows.map((k) => {
    const components = k.componentTree ? flattenComponents(k.componentTree) : [];
    return {
      literal: k.literal,
      strokeCount: k.strokeCount,
      grade: k.grade,
      jlpt: k.jlpt,
      frequency: k.frequency,
      onReadings: k.onReadings,
      kunReadings: k.kunReadings,
      nanori: k.nanori,
      meanings: { en: k.meaningsEn, fr: k.meaningsFr },
      strokes: strokePaths(k.strokeSvg),
      componentTree: k.componentTree,
      linkedComponents: components.filter((c) => known.has(c)),
      words: words.get(k.literal) ?? [],
    };
  });
}

function groupBy<T, K>(rows: T[], key: (row: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = map.get(k);
    if (list) list.push(row);
    else map.set(k, [row]);
  }
  return map;
}

/** Writes dictionary.json and kanji.json to `outDir`, reading the dictionary from `db`. */
export async function writeStaticFiles(db: Db, outDir: string, sentencesPerEntry: number) {
  const { dictionary, index, details, kanji } = await buildStaticData(db, { sentencesPerEntry });
  await mkdir(outDir, { recursive: true });
  // Details are written in files of ENTRIES_PER_DETAILS_FILE entries; rebuilt each time.
  await rm(join(outDir, "details"), { recursive: true, force: true });
  await mkdir(join(outDir, "details"), { recursive: true });
  // The dictionary, index and details are binary (see core/binary); the kanji stay JSON.
  const dictionaryBytes = encodeBinary(dictionary);
  const kanjiJson = JSON.stringify(kanji);
  await rm(join(outDir, "dictionary.json"), { force: true });
  await rm(join(outDir, "index.json"), { force: true });
  await writeFile(join(outDir, "dictionary.bin"), Buffer.from(dictionaryBytes));
  await writeFile(join(outDir, "index.bin"), Buffer.from(index));
  await writeFile(join(outDir, "kanji.json"), kanjiJson);
  let detailsBytes = 0;
  for (let i = 0, file = 0; i < details.length; i += ENTRIES_PER_DETAILS_FILE, file++) {
    const bytes = encodeBinary(details.slice(i, i + ENTRIES_PER_DETAILS_FILE));
    detailsBytes += bytes.byteLength;
    await writeFile(join(outDir, "details", `${file}.bin`), Buffer.from(bytes));
  }
  return {
    entries: dictionary.entries.length,
    kanji: kanji.kanji.length,
    dictionaryBytes: dictionaryBytes.byteLength,
    indexBytes: index.byteLength,
    detailsBytes,
    kanjiBytes: Buffer.byteLength(kanjiJson),
  };
}
