import {
  type ComponentNode,
  distinctExamples,
  type FuriganaSegment,
  flattenComponents,
} from "@kakehashi/core";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "./index";
import {
  entries,
  entryFrequencies,
  entryKanji,
  entryReadings,
  entrySentences,
  glosses,
  kanji,
  senses,
  sentences,
  wordFurigana,
} from "./schema";
import type { GlossLang } from "./search";

export interface Sense {
  partsOfSpeech: string[];
  fields: string[];
  misc: string[];
  info: string | null;
  glosses: string[];
  /** Model that machine-translated this sense from English; null for a human translation. */
  machineModel: string | null;
}

export interface EntryDetails {
  id: number;
  rank: number;
  /** JLPT level of the word (1 = N1 … 5 = N5), from OpenJLPT's lists; null when none. */
  jlpt: number | null;
  kanji: { text: string; info: string[] }[];
  readings: { text: string; romaji: string; noKanji: boolean; restrictTo: string[] }[];
  /** Senses per language; an entry may have no French senses. */
  senses: Record<GlossLang, Sense[]>;
  /** Kanji used in the written forms, in order of first appearance. */
  kanjiInfo: {
    literal: string;
    meanings: string[];
    onReadings: string[];
    kunReadings: string[];
    /** Stroke paths in drawing order (empty when KanjiVG has no data for it). */
    strokes: string[];
    /** Model that machine-translated the meanings shown; null when not machine-translated. */
    meaningsModel: string | null;
  }[];
  /** frModel: the model that machine-translated `fr`, or null when it comes from Tatoeba. */
  sentences: {
    id: number;
    ja: string;
    en: string | null;
    fr: string | null;
    frModel: string | null;
  }[];
  /** How common the word is per corpus (e.g. newspapers); rank 1 is the most common. */
  frequencies: { source: string; rank: number; usage: number | null }[];
  /** Expressions (JMdict "exp") written with this word's kanji, most common first. */
  expressions: { id: number; kanji: string | null; reading: string; gloss: string | null }[];
  /** Where the reading of each kanji group is (JmdictFurigana); null when the word has none. */
  furigana: FuriganaSegment[] | null;
}

const SENTENCE_LIMIT = 10;
const EXPRESSION_LIMIT = 10;

export async function getEntry(
  db: Db,
  id: number,
  lang: GlossLang = "en",
): Promise<EntryDetails | null> {
  const [entry] = await db.select().from(entries).where(eq(entries.id, id));
  if (!entry) return null;

  const mainKanji = (
    await db
      .select({ text: entryKanji.text })
      .from(entryKanji)
      .where(eq(entryKanji.entryId, id))
      .orderBy(asc(entryKanji.position))
      .limit(1)
  )[0]?.text;
  const [kanjiRows, readingRows, glossRows, sentenceRows, frequencyRows] = await Promise.all([
    db
      .select()
      .from(entryKanji)
      .where(eq(entryKanji.entryId, id))
      .orderBy(asc(entryKanji.position)),
    db
      .select()
      .from(entryReadings)
      .where(eq(entryReadings.entryId, id))
      .orderBy(asc(entryReadings.position)),
    // Every sense, even one without glosses (a Japanese definition only): it shows in English.
    db
      .select({
        senseId: senses.id,
        partsOfSpeech: senses.partsOfSpeech,
        fields: senses.fields,
        misc: senses.misc,
        info: senses.info,
        lang: glosses.lang,
        text: glosses.text,
        machineModel: glosses.machineModel,
      })
      .from(senses)
      .leftJoin(glosses, eq(glosses.senseId, senses.id))
      .where(eq(senses.entryId, id))
      .orderBy(asc(senses.position), asc(glosses.position)),
    // Prefer sentences checked as good examples, then shorter ones, then ones translated
    // into the requested language.
    db
      .select({
        id: sentences.id,
        ja: sentences.ja,
        en: sentences.en,
        fr: sentences.fr,
        frModel: sentences.frModel,
      })
      .from(entrySentences)
      .innerJoin(sentences, eq(sentences.id, entrySentences.sentenceId))
      .where(eq(entrySentences.entryId, id))
      .orderBy(
        desc(entrySentences.verified),
        sql`(${lang === "fr" ? sentences.fr : sentences.en}) IS NULL`,
        sql`length(${sentences.ja})`,
        asc(sentences.id),
      )
      // Several rows more than shown: some are repeats of a translation (see distinctExamples).
      .limit(SENTENCE_LIMIT * 4),
    db
      .select({
        source: entryFrequencies.source,
        rank: entryFrequencies.rank,
        usage: entryFrequencies.usage,
      })
      .from(entryFrequencies)
      .where(eq(entryFrequencies.entryId, id))
      .orderBy(asc(entryFrequencies.source)),
  ]);
  const expressions = mainKanji ? await expressionsWith(db, id, mainKanji, lang) : [];
  // The reading shown for the headword, and how its kanji group divides it.
  const shownReading = readingRows.find(
    (r) => r.restrictTo.length === 0 || (mainKanji && r.restrictTo.includes(mainKanji)),
  );
  const furigana =
    mainKanji && shownReading
      ? (((
          await db
            .select({ segments: wordFurigana.segments })
            .from(wordFurigana)
            .where(
              and(
                eq(wordFurigana.kanji, mainKanji),
                eq(wordFurigana.reading, shownReading.hiragana),
              ),
            )
            .limit(1)
        )[0]?.segments as FuriganaSegment[] | undefined) ?? null)
      : null;

  // One sense per language: a sense with English and French glosses is listed twice.
  const bySense = new Map<string, { lang: GlossLang; sense: Sense }>();
  for (const g of glossRows) {
    const lang: GlossLang = g.lang ?? "en";
    const key = `${g.senseId}:${lang}`;
    const current = bySense.get(key) ?? {
      lang,
      sense: {
        partsOfSpeech: g.partsOfSpeech,
        fields: g.fields,
        misc: g.misc,
        info: g.info,
        glosses: [],
        machineModel: g.machineModel,
      },
    };
    if (g.text !== null) {
      current.sense.glosses.push(g.text);
      current.sense.machineModel ??= g.machineModel;
    }
    bySense.set(key, current);
  }
  const sensesByLang: Record<GlossLang, Sense[]> = { en: [], fr: [] };
  for (const { lang: l, sense } of bySense.values()) sensesByLang[l].push(sense);
  // A sense with only a Japanese note is left out once the language has glossed senses.
  for (const l of ["en", "fr"] as const) {
    if (sensesByLang[l].some((s) => s.glosses.length > 0)) {
      sensesByLang[l] = sensesByLang[l].filter((s) => s.glosses.length > 0);
    }
  }

  // Kanji of the forms that are shown: not those of search-only forms (JMdict "sK").
  const literals = [
    ...new Set(kanjiRows.filter((k) => !k.info.includes("sK")).flatMap((k) => [...k.text])),
  ];
  const kanjiRowsInfo =
    literals.length === 0
      ? []
      : await db
          .select({
            literal: kanji.literal,
            meaningsEn: kanji.meaningsEn,
            meaningsFr: kanji.meaningsFr,
            meaningsFrModel: kanji.meaningsFrModel,
            onReadings: kanji.onReadings,
            kunReadings: kanji.kunReadings,
            strokeSvg: kanji.strokeSvg,
          })
          .from(kanji)
          .where(inArray(kanji.literal, literals));
  const kanjiInfo = literals.flatMap((literal) => {
    const k = kanjiRowsInfo.find((r) => r.literal === literal);
    if (!k) return [];
    const french = lang === "fr" && k.meaningsFr.length > 0;
    const meanings = french ? k.meaningsFr : k.meaningsEn;
    return [
      {
        literal,
        meanings,
        onReadings: k.onReadings,
        kunReadings: k.kunReadings,
        strokes: strokePaths(k.strokeSvg),
        meaningsModel: french ? k.meaningsFrModel : null,
      },
    ];
  });

  return {
    id,
    rank: entry.rank,
    jlpt: entry.jlpt,
    kanji: kanjiRows.map((k) => ({ text: k.text, info: k.info })),
    readings: readingRows.map((r) => ({
      text: r.text,
      romaji: r.romaji,
      noKanji: r.noKanji,
      restrictTo: r.restrictTo,
    })),
    senses: sensesByLang,
    kanjiInfo,
    sentences: distinctExamples(sentenceRows, SENTENCE_LIMIT),
    frequencies: frequencyRows,
    expressions,
    furigana,
  };
}

/** Expressions (part of speech "exp") that contain `kanji`, other than the entry itself. */
async function expressionsWith(
  db: Db,
  id: number,
  kanji: string,
  lang: GlossLang,
): Promise<EntryDetails["expressions"]> {
  const found = await db.execute<{ id: number }>(sql`
    SELECT e.id FROM ${entries} e
    WHERE e.id <> ${id}
      AND EXISTS (SELECT 1 FROM ${entryKanji} k
        WHERE k.entry_id = e.id AND position(${kanji} in k.text) > 0)
      AND EXISTS (SELECT 1 FROM ${senses} s
        WHERE s.entry_id = e.id AND 'exp' = ANY(s.parts_of_speech))
    ORDER BY e.rank, e.id
    LIMIT ${EXPRESSION_LIMIT}`);
  const ids = found.map((r) => r.id);
  if (ids.length === 0) return [];
  const [kanjiRows, readingRows, glossRows] = await Promise.all([
    db
      .select()
      .from(entryKanji)
      .where(inArray(entryKanji.entryId, ids))
      .orderBy(asc(entryKanji.position)),
    db
      .select()
      .from(entryReadings)
      .where(inArray(entryReadings.entryId, ids))
      .orderBy(asc(entryReadings.position)),
    db
      .select({ entryId: senses.entryId, lang: glosses.lang, text: glosses.text })
      .from(senses)
      .innerJoin(glosses, eq(glosses.senseId, senses.id))
      .where(and(inArray(senses.entryId, ids), inArray(glosses.lang, [lang, "en"])))
      .orderBy(asc(senses.position), asc(glosses.position)),
  ]);
  return ids.map((expressionId) => {
    const own = glossRows.filter((g) => g.entryId === expressionId);
    const gloss = own.find((g) => g.lang === lang)?.text ?? own[0]?.text ?? null;
    return {
      id: expressionId,
      kanji: kanjiRows.find((k) => k.entryId === expressionId)?.text ?? null,
      reading: readingRows.find((r) => r.entryId === expressionId)?.text ?? "",
      gloss,
    };
  });
}

export interface KanjiDetails {
  literal: string;
  strokeCount: number;
  grade: number | null;
  jlpt: number | null;
  frequency: number | null;
  onReadings: string[];
  kunReadings: string[];
  nanori: string[];
  meanings: Record<GlossLang, string[]>;
  /** Model that machine-translated the French meanings; null when they come from KANJIDIC2. */
  frModel: string | null;
  strokeSvg: string | null;
  componentTree: ComponentNode | null;
  /** Components that have their own kanji page. */
  linkedComponents: string[];
  /** Common words written with this kanji. */
  words: {
    id: number;
    text: string;
    reading: string;
    /** First gloss in each language. */
    gloss: Partial<Record<GlossLang, string>>;
  }[];
}

const WORD_LIMIT = 12;

export async function getKanji(db: Db, literal: string): Promise<KanjiDetails | null> {
  const [k] = await db.select().from(kanji).where(eq(kanji.literal, literal));
  if (!k) return null;

  const components = k.componentTree ? flattenComponents(k.componentTree) : [];
  const [linked, words] = await Promise.all([
    components.length === 0
      ? []
      : db.select({ literal: kanji.literal }).from(kanji).where(inArray(kanji.literal, components)),
    db.execute<{ id: number; text: string; reading: string }>(sql`
      SELECT DISTINCT ON (e.rank, e.id) e.id, k.text, r.text AS reading
      FROM ${entryKanji} k
        JOIN ${entries} e ON e.id = k.entry_id
        JOIN ${entryReadings} r ON r.entry_id = e.id AND r.position = 0
      WHERE k.text LIKE ${`%${literal}%`} AND k.position = 0
      ORDER BY e.rank, e.id
      LIMIT ${WORD_LIMIT}`),
  ]);

  const glossRows =
    words.length === 0
      ? []
      : await db
          .selectDistinctOn([senses.entryId, glosses.lang], {
            entryId: senses.entryId,
            lang: glosses.lang,
            text: glosses.text,
          })
          .from(senses)
          .innerJoin(glosses, eq(glosses.senseId, senses.id))
          .where(
            inArray(
              senses.entryId,
              words.map((w) => w.id),
            ),
          )
          .orderBy(senses.entryId, glosses.lang, asc(senses.position), asc(glosses.position));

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
    frModel: k.meaningsFrModel,
    strokeSvg: k.strokeSvg,
    componentTree: k.componentTree,
    linkedComponents: linked.map((r) => r.literal),
    words: words.map((w) => ({
      id: w.id,
      text: w.text,
      reading: w.reading,
      gloss: Object.fromEntries(
        glossRows.filter((g) => g.entryId === w.id).map((g) => [g.lang, g.text]),
      ),
    })),
  };
}

/** The `d` of each stroke path in a KanjiVG stroke-order SVG, in drawing order. */
export function strokePaths(svg: string | null): string[] {
  return svg ? [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1] as string) : [];
}
