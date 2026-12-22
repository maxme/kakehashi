import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createDb,
  type Db,
  getEntry,
  getKanji,
  schema,
  searchEntries,
  sentenceStats,
} from "@kakehashi/db";
import { asc, eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parseJmdict } from "./jmdict";
import {
  applyKanjiTranslations,
  exportKanjiBatches,
  findKanjiCandidates,
  importKanjiBatches,
} from "./kanji-translations";
import { parseKanjidic } from "./kanjidic";
import { parseKanjiVg } from "./kanjivg";
import { loadFrequencies } from "./load-frequency";
import { loadFurigana } from "./load-furigana";
import { loadJmdict } from "./load-jmdict";
import { loadKanji } from "./load-kanji";
import { loadSentences } from "./load-sentences";
import { loadWiktionary } from "./load-wiktionary";
import {
  applyMachineTranslations,
  englishSenses,
  japaneseDefinitions,
  japaneseSense,
  sourceHash,
} from "./machine-translations";
import { loadTranslations, saveTranslations } from "./saved-translations";
import {
  applySentenceTranslations,
  exportSentenceBatches,
  findSentenceCandidates,
  importSentenceBatches,
} from "./sentence-translations";
import { findCandidates } from "./translate";
import { exportBatches, importBatches } from "./translate-files";
import { parseWiktionaryDump } from "./wiktionary";

// End-to-end: import every fixture into one scratch database, then query it.
// (A single file, because test files run in parallel and would share the database.)
const ADMIN_URL =
  process.env.DATABASE_URL ?? "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";
const TEST_DB = "kakehashi_test";
const MIGRATIONS = fileURLToPath(new URL("../../db/drizzle", import.meta.url));
const FIXTURE = new URL("../fixtures/jmdict-sample.xml", import.meta.url);
const fixture = (name: string) => new URL(`../fixtures/${name}`, import.meta.url);

async function* text(name: string) {
  yield await readFile(fixture(name), "utf8");
}
async function* lines(name: string) {
  yield* (await readFile(fixture(name), "utf8")).split("\n").filter(Boolean);
}

let db: Db;

beforeAll(async () => {
  const admin = postgres(ADMIN_URL, { max: 1, onnotice: () => {} });
  await admin.unsafe(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await admin.unsafe(`CREATE DATABASE ${TEST_DB}`);
  await admin.end();

  const url = new URL(ADMIN_URL);
  url.pathname = `/${TEST_DB}`;
  db = createDb(url.toString());
  await migrate(db, { migrationsFolder: MIGRATIONS });

  async function* xml() {
    yield await readFile(FIXTURE, "utf8");
  }
  await loadJmdict(db, parseJmdict(xml()));
  await loadKanji(
    db,
    parseKanjidic(text("kanjidic2-sample.xml")),
    parseKanjiVg(text("kanjivg-sample.xml")),
  );
  await loadWiktionary(db, parseWiktionaryDump(text("wiktionary-sample.xml")));
  await loadSentences(db, {
    index: lines("tatoeba/jpn_indices.csv"),
    jpn: lines("tatoeba/jpn_sentences.tsv"),
    eng: lines("tatoeba/eng_sentences.tsv"),
    fra: lines("tatoeba/fra_sentences.tsv"),
    jpnFraLinks: lines("tatoeba/jpn-fra_links.tsv"),
    engFraLinks: lines("tatoeba/eng-fra_links.tsv"),
  });
});

afterAll(async () => {
  await db?.$client.end();
});

async function top(query: string, lang: "en" | "fr" = "en") {
  const { results } = await searchEntries(db, query, { lang });
  return results;
}

describe("searchEntries", () => {
  it.each([
    ["neko", "en"],
    ["ねこ", "en"],
    ["ネコ", "en"],
    ["猫", "en"],
    ["cat", "en"],
    ["chat", "fr"],
  ] as const)("%s (%s) → 猫 first", async (query, lang) => {
    expect((await top(query, lang))[0]?.kanji[0]).toBe("猫");
  });

  it.each([
    ["ecrire", "écrire"],
    ["etude", "étude"],
  ])("French gloss %s finds the same entries as %s, accents aside", async (plain, accented) => {
    const withoutAccents = await top(plain, "fr");
    expect(withoutAccents.length).toBeGreaterThan(0);
    expect(withoutAccents.map((r) => r.id)).toEqual((await top(accented, "fr")).map((r) => r.id));
  });

  it("finds a kana word with two neighbouring syllables swapped (キャット)", async () => {
    // "きゃとっ" is キャット with と and っ swapped; no entry has that reading.
    expect((await top("きゃとっ")).map((r) => r.readings[0])).toContain("キャット");
    expect((await top("kyatto")).map((r) => r.readings[0])).toContain("キャット");
  });

  it("prefers a first-sense gloss of a common word over a later sense or a rare word", async () => {
    // 取る is more common but "to eat" is only its second sense; キャット is glossed exactly "cat".
    expect((await top("to eat"))[0]?.kanji[0]).toBe("食べる");
    expect((await top("cat")).map((r) => r.kanji[0] ?? r.readings[0])).toEqual([
      "猫",
      "キャット",
      "猫舌",
    ]);
  });

  it("keeps only the entries of the filter's part of speech (#exp)", async () => {
    expect((await top("ground hardens #exp")).map((r) => r.kanji[0])).toEqual(["雨降って地固まる"]);
    expect(await top("ground hardens #noun")).toEqual([]);
    expect((await top("cat #noun")).map((r) => r.kanji[0])).toContain("猫");
    expect(await top("cat #exp")).toEqual([]);
  });

  it("ranks a word in the user's language above the same letters read as romaji", async () => {
    // "chien" is French for dog, and also romaji for ちえん (遅延).
    expect((await top("chien", "fr")).map((r) => r.kanji[0])).toEqual(["犬", "遅延"]);
    expect((await top("chien", "en"))[0]?.kanji[0]).toBe("遅延");
  });

  it.each([
    ["konichiwa", "こんにちは"],
    ["konnichiwa", "こんにちは"],
    ["こにちわ", "こんにちは"],
    ["dozo", "どうぞ"],
    ["douzo", "どうぞ"],
  ])("tolerates spelling mistakes: %s → %s", async (query, reading) => {
    const [first] = await top(query);
    expect(first?.readings[0]).toBe(reading);
  });

  it("only suggests other spellings when nothing matches as typed", async () => {
    // がっこ exists, so no spelling suggestion; 学校 がっこう still shows as a longer word.
    const gakko = await top("gakko");
    expect(gakko.map((r) => [r.readings[0], r.match.kind])).toEqual([
      ["がっこ", "exact"],
      ["がっこう", "prefix"],
    ]);
    // Nothing is spelled どぞ: suggest the closest spellings first (どうぞ before どうぞう).
    expect((await top("dozo")).map((r) => r.readings[0])).toEqual(["どうぞ", "どうぞう"]);
  });

  it("says which spelling a fuzzy match has", async () => {
    expect((await top("dozo"))[0]?.match).toEqual({ kind: "fuzzy", reading: "どうぞ" });
    expect((await top("douzo"))[0]?.match).toEqual({ kind: "exact" });
  });

  it("finds compounds by prefix after the exact match", async () => {
    expect((await top("neko")).map((r) => r.kanji[0])).toEqual(["猫", "猫舌"]);
  });

  it("flags exact gloss matches", async () => {
    const [neko] = await top("cat");
    expect(neko?.match).toEqual({ kind: "gloss", exact: true });
  });

  it("deinflects verbs and reports the removed inflections", async () => {
    const [first] = await top("食べなかった");
    expect(first?.kanji[0]).toBe("食べる");
    expect(first?.match).toEqual({
      kind: "deinflected",
      form: "食べる",
      reasons: ["past", "negative"],
    });
  });

  it("finds する nouns from conjugated forms", async () => {
    expect((await top("勉強しました"))[0]?.kanji[0]).toBe("勉強");
  });

  it("does not deinflect into the wrong verb class", async () => {
    // 書いた → 書く (godan), never 書いる.
    expect((await top("かいた"))[0]?.kanji[0]).toBe("書く");
  });

  it("returns French senses when available and falls back to English", async () => {
    const [neko] = await top("猫", "fr");
    expect(neko).toMatchObject({ glossLang: "fr", senses: [{ glosses: ["chat", "chatte"] }] });
    const [nekojita] = await top("猫舌", "fr");
    expect(nekojita?.glossLang).toBe("en");
  });

  it("falls back to English glosses when a French search finds nothing", async () => {
    const [first] = await top("cat tongue", "fr");
    expect(first).toMatchObject({ kanji: ["猫舌"], glossLang: "en" });
  });

  it("finds Wiktionary idioms by kanji, reading and English", async () => {
    expect((await top("石の上にも三年"))[0]?.kanji[0]).toBe("石の上にも三年");
    expect((await top("いそがばまわれ"))[0]?.kanji[0]).toBe("急がば回れ");
    expect((await top("persistence pays", "en")).map((r) => r.kanji[0])).toContain(
      "石の上にも三年",
    );
  });

  it("keeps Wiktionary idioms when JMdict is loaded again", async () => {
    async function* xml() {
      yield await readFile(FIXTURE, "utf8");
    }
    await loadJmdict(db, parseJmdict(xml()));
    expect((await top("石の上にも三年"))[0]?.kanji[0]).toBe("石の上にも三年");
  });

  it("applies an English translation of a Japanese definition and keeps the note", async () => {
    const [entry] = await top("いそがばまわれ");
    const id = entry?.id as number;
    const definition = (await japaneseDefinitions(db, [id])).get(id) as string;
    await db.insert(schema.entryTranslations).values({
      entryId: id,
      lang: "en",
      sourceHash: sourceHash(japaneseSense(definition)),
      senses: [["slow and steady wins the race"]],
      model: "test-model",
    });
    await applyMachineTranslations(db);
    const [translated] = await top("slow and steady wins the race", "en");
    expect(translated?.kanji[0]).toBe("急がば回れ");
    // The English sense replaces the bare Japanese one: one sense, with the note.
    expect(translated?.senses).toEqual([
      expect.objectContaining({ glosses: ["slow and steady wins the race"], info: definition }),
    ]);
    // Re-applying keeps it, and removing the translation leaves the bare Japanese sense again.
    await applyMachineTranslations(db);
    expect((await top("いそがばまわれ", "en"))[0]?.senses.length).toBe(1);
    await db.delete(schema.entryTranslations).where(eq(schema.entryTranslations.entryId, id));
    await applyMachineTranslations(db);
    expect((await top("いそがばまわれ", "en"))[0]?.senses).toEqual([
      expect.objectContaining({ glosses: [], info: definition }),
    ]);
  });

  it("English 'chat' finds おしゃべり, not 猫", async () => {
    expect((await top("chat", "en"))[0]?.readings[0]).toBe("おしゃべり");
  });

  it("re-importing does not duplicate rows", async () => {
    async function* xml() {
      yield await readFile(FIXTURE, "utf8");
    }
    await loadJmdict(db, parseJmdict(xml()));
    expect(await top("猫")).toHaveLength(2);
  });
});

describe("searchEntries sort", () => {
  // Levels and frequencies are set on the test entries, then put back as they were.
  async function withEntries<T>(
    ids: number[],
    change: { jlpt?: (number | null)[]; frequency?: (number | null)[] },
    body: () => Promise<T>,
  ): Promise<T> {
    const before = await db
      .select({ id: schema.entries.id, jlpt: schema.entries.jlpt })
      .from(schema.entries);
    const saved = before.filter((r) => ids.includes(r.id));
    const savedFreq = await db
      .select()
      .from(schema.entryFrequencies)
      .where(inArray(schema.entryFrequencies.entryId, ids));
    try {
      for (const [i, id] of ids.entries()) {
        if (change.jlpt) {
          await db
            .update(schema.entries)
            .set({ jlpt: change.jlpt[i] ?? null })
            .where(eq(schema.entries.id, id));
        }
        if (change.frequency) {
          await db.delete(schema.entryFrequencies).where(eq(schema.entryFrequencies.entryId, id));
          const rank = change.frequency[i];
          if (rank !== null && rank !== undefined) {
            await db.insert(schema.entryFrequencies).values({ entryId: id, source: "test", rank });
          }
        }
      }
      return await body();
    } finally {
      for (const r of saved) {
        await db.update(schema.entries).set({ jlpt: r.jlpt }).where(eq(schema.entries.id, r.id));
      }
      await db.delete(schema.entryFrequencies).where(inArray(schema.entryFrequencies.entryId, ids));
      if (savedFreq.length > 0) await db.insert(schema.entryFrequencies).values(savedFreq);
    }
  }

  it("lists JLPT N5 first, or N1 first, with unlevelled entries last", async () => {
    const { results } = await searchEntries(db, "#noun");
    const ids = results.slice(0, 3).map((r) => r.id);
    expect(ids).toHaveLength(3);
    const [a, b, c] = ids as [number, number, number];
    await withEntries([a, b, c], { jlpt: [1, 5, null] }, async () => {
      const n5 = (await searchEntries(db, "#noun", { sort: "jlpt-n5-first" })).results.map(
        (r) => r.id,
      );
      expect(n5.indexOf(b)).toBeLessThan(n5.indexOf(a));
      expect(n5.indexOf(a)).toBeLessThan(n5.indexOf(c));
      const n1 = (await searchEntries(db, "#noun", { sort: "jlpt-n1-first" })).results.map(
        (r) => r.id,
      );
      expect(n1.indexOf(a)).toBeLessThan(n1.indexOf(b));
      expect(n1.indexOf(b)).toBeLessThan(n1.indexOf(c));
    });
  });

  it("lists the most frequent word first, and keeps the relevance order otherwise", async () => {
    const { results } = await searchEntries(db, "neko", { limit: 30 });
    const ids = results.slice(0, 2).map((r) => r.id);
    const [first, second] = ids as [number, number];
    // The relevance leader gets the rarer corpus rank, so frequency must reverse the pair.
    await withEntries([first, second], { frequency: [900, 2] }, async () => {
      const byFrequency = (await searchEntries(db, "neko", { sort: "frequency" })).results.map(
        (r) => r.id,
      );
      expect(byFrequency.indexOf(second)).toBeLessThan(byFrequency.indexOf(first));
      const relevance = (await searchEntries(db, "neko")).results.map((r) => r.id);
      expect(relevance[0]).toBe(first);
    });
  });
});

describe("loadKanji", () => {
  it("stores readings, meanings, stroke order and components", async () => {
    const [neko] = await db.select().from(schema.kanji).where(eq(schema.kanji.literal, "猫"));
    expect(neko).toMatchObject({ strokeCount: 11, kunReadings: ["ねこ"], meaningsFr: ["chat"] });
    expect(neko?.strokeSvg?.match(/<path /g)).toHaveLength(11);
    const components = await db
      .select({ c: schema.kanjiComponents.component })
      .from(schema.kanjiComponents)
      .where(eq(schema.kanjiComponents.kanji, "猫"));
    expect(components.map((r) => r.c)).toContain("田");
  });

  it("keeps kanji without KanjiVG data", async () => {
    const [rare] = await db.select().from(schema.kanji).where(eq(schema.kanji.literal, "丂"));
    expect(rare?.strokeSvg).toBeNull();
  });
});

describe("loadSentences", () => {
  async function sentencesFor(entryId: number) {
    return db
      .select({
        ja: schema.sentences.ja,
        en: schema.sentences.en,
        fr: schema.sentences.fr,
        verified: schema.entrySentences.verified,
      })
      .from(schema.entrySentences)
      .innerJoin(schema.sentences, eq(schema.sentences.id, schema.entrySentences.sentenceId))
      .where(eq(schema.entrySentences.entryId, entryId))
      .orderBy(asc(schema.sentences.id));
  }

  it("links sentences to entries with their EN and FR translations", async () => {
    expect(await sentencesFor(1467640)).toEqual([
      {
        ja: "猫が魚を食べた。",
        en: "The cat ate the fish.",
        fr: "Le chat a mangé le poisson.",
        verified: true,
      },
      {
        ja: "犬は猫が嫌い。",
        en: "Dogs hate cats.",
        fr: "Les chiens détestent les chats.",
        verified: false,
      },
    ]);
  });

  it("matches kanji headwords with readings, and kana headwords only to kana words", async () => {
    expect((await sentencesFor(1374550)).map((s) => s.ja)).toEqual(["勉強している。"]); // 勉強(べんきょう)
    expect((await sentencesFor(1002840)).map((s) => s.ja)).toEqual(["おしゃべりが好き。"]); // no kanji form
    // "ねこ" written in kana is not linked to 猫, which is normally written in kanji.
    expect((await sentencesFor(1467640)).map((s) => s.ja)).not.toContain("ねこが好き。");
  });

  it("takes French from the English translation when there is no direct one", async () => {
    // 102 has no jpn-fra link; its English translation 202 is linked to French 302.
    const [studying] = await sentencesFor(1374550);
    expect(studying).toMatchObject({ en: "I am studying.", fr: "J'étudie." });
    // A direct translation wins over one through English (101 → 301, and 201 → 303).
    const [, dogs] = await sentencesFor(1467640);
    expect(dogs?.fr).toBe("Les chiens détestent les chats.");
  });

  it("links an ambiguous kana word only to its clearly most common entry", async () => {
    // ビート is both "beet" and "beat", equally (un)common: 106 is linked to neither.
    expect(await sentencesFor(1104420)).toEqual([]);
    expect(await sentencesFor(1104430)).toEqual([]);
    // ハム "ham" is common, ハム "hum" is not: 107 goes to "ham" only.
    expect((await sentencesFor(1086830)).map((s) => s.ja)).toEqual(["ハムを食べた。"]);
    expect(await sentencesFor(1086840)).toEqual([]);
  });

  it("skips index lines whose sentence is missing", async () => {
    const all = await db.select({ id: schema.sentences.id }).from(schema.sentences);
    expect(all.map((r) => r.id).sort()).toEqual([100, 101, 102, 103, 104, 106, 107]);
  });
});

describe("getEntry", () => {
  it("returns forms, readings, senses per language, kanji and example sentences", async () => {
    const neko = await getEntry(db, 1467640, "fr");
    expect(neko).toMatchObject({
      kanji: [{ text: "猫", info: [] }],
      readings: [{ text: "ねこ", romaji: "neko" }],
      senses: {
        en: [{ partsOfSpeech: ["n"], glosses: ["cat (esp. the domestic cat)"] }],
        fr: [{ glosses: ["chat", "chatte"] }],
      },
      kanjiInfo: [{ literal: "猫", meanings: ["chat"], kunReadings: ["ねこ"] }],
    });
    expect(neko?.kanjiInfo[0]?.strokes).toHaveLength(11);
    // Verified example first.
    expect(neko?.sentences.map((s) => s.id)).toEqual([100, 101]);
  });

  it("returns null for an unknown id", async () => {
    expect(await getEntry(db, 1)).toBeNull();
  });
});

describe("getKanji", () => {
  it("returns details, linked components and words using the kanji", async () => {
    const neko = await getKanji(db, "猫");
    expect(neko).toMatchObject({
      strokeCount: 11,
      meanings: { en: ["cat"], fr: ["chat"] },
      componentTree: { element: "猫" },
      linkedComponents: ["田"],
    });
    // Most common first: 猫 (nf10) before 猫舌 (unranked).
    expect(neko?.words.map((w) => w.text)).toEqual(["猫", "猫舌"]);
    expect(neko?.words[0]?.gloss.en).toMatch(/^cat/);
  });
});

// Last: adds machine translations to the shared fixture database.
describe("applyMachineTranslations", () => {
  it("adds current translations as machine French senses, never over a human one", async () => {
    const english = await englishSenses(db, [1583120, 1326980, 1467640]);
    const hash = (id: number) => sourceHash(english.get(id) ?? []);
    await db.insert(schema.entryTranslations).values([
      // 猫舌: no French yet, translation made from the current English text.
      {
        entryId: 1583120,
        lang: "fr",
        sourceHash: hash(1583120),
        senses: [["sensibilité aux aliments chauds", "langue de chat"]],
        model: "test",
      },
      // 取る: made from English text that has since changed.
      {
        entryId: 1326980,
        lang: "fr",
        sourceHash: "stale",
        senses: [["prendre"], ["manger"]],
        model: "test",
      },
      // 猫: already has a human French translation.
      {
        entryId: 1467640,
        lang: "fr",
        sourceHash: hash(1467640),
        senses: [["félin"]],
        model: "test",
      },
    ]);

    expect(await applyMachineTranslations(db)).toBe(1);
    expect(await applyMachineTranslations(db)).toBe(1); // re-runnable, no duplicates

    const nekojita = await getEntry(db, 1583120, "fr");
    expect(nekojita?.senses.fr).toEqual([
      expect.objectContaining({
        partsOfSpeech: ["n"],
        glosses: ["sensibilité aux aliments chauds", "langue de chat"],
        machineModel: "test",
      }),
    ]);
    expect((await getEntry(db, 1326980, "fr"))?.senses.fr).toEqual([]);
    expect((await getEntry(db, 1467640, "fr"))?.senses.fr.map((s) => s.machineModel)).toEqual([
      null,
    ]);

    // Retranslate stale machine translations, never current ones or human French.
    const ids = (await findCandidates(db, { scope: "all" })).map((c) => c.id);
    expect(ids).toContain(1326980);
    expect(ids).not.toContain(1583120);
    expect(ids).not.toContain(1467640);

    // Machine glosses are searchable and flagged in results.
    const [found] = await top("langue de chat", "fr");
    expect(found).toMatchObject({ id: 1583120, glossLang: "fr" });
    expect(found?.senses[0]?.machineModel).toBe("test");
  });
});

describe("translation through files", () => {
  it("exports batches with instructions, then validates and saves the output", async () => {
    const dir = await mkdtemp(join(tmpdir(), "kakehashi-translate-"));
    const [candidate] = await findCandidates(db, { scope: "all", limit: 1, redo: true });
    if (!candidate) throw new Error("no candidate in fixtures");
    expect(await exportBatches(dir, [candidate])).toBe(1);
    expect(await readFile(join(dir, "INSTRUCTIONS.md"), "utf8")).toContain("into French");
    const batch = JSON.parse(await readFile(join(dir, "batch-001.json"), "utf8"));
    expect(batch.input[0]).toMatchObject({ id: candidate.id });

    const senses = candidate.senses.map((_, i) => [`sens ${i + 1}`]);
    await writeFile(
      join(dir, "out-001.json"),
      JSON.stringify({ entries: [{ id: candidate.id, senses }] }),
    );
    expect(await importBatches(db, dir, "files-test")).toEqual({
      saved: 1,
      rejected: 0,
      missing: 0,
    });
    const [row] = await db
      .select()
      .from(schema.entryTranslations)
      .where(eq(schema.entryTranslations.entryId, candidate.id));
    expect(row).toMatchObject({ model: "files-test", senses });
  });
});

describe("kanji translations through files", () => {
  it("translates kanji without French, labels them, and keeps them across re-imports", async () => {
    const candidates = await findKanjiCandidates(db);
    const literals = candidates.map((c) => c.kanji);
    expect(literals).toContain("丂");
    expect(literals).not.toContain("猫"); // KANJIDIC2 already has « chat »

    const dir = await mkdtemp(join(tmpdir(), "kakehashi-kanji-"));
    const one = candidates.filter((c) => c.kanji === "丂");
    expect(await exportKanjiBatches(dir, one)).toBe(1);
    await writeFile(
      join(dir, "out-001.json"),
      JSON.stringify({ kanji: [{ kanji: "丂", meanings: ["obstacle", " obstacle "] }] }),
    );
    expect(await importKanjiBatches(db, dir, "files-test")).toEqual({
      saved: 1,
      rejected: 0,
      missing: 0,
    });
    expect(await applyKanjiTranslations(db)).toBe(1);
    expect(await getKanji(db, "丂")).toMatchObject({
      meanings: { fr: ["obstacle"] },
      frModel: "files-test",
    });
    expect((await getKanji(db, "猫"))?.frModel).toBeNull();

    // Re-importing KANJIDIC2 resets the meanings; applying again restores the translation.
    await loadKanji(
      db,
      parseKanjidic(text("kanjidic2-sample.xml")),
      parseKanjiVg(text("kanjivg-sample.xml")),
    );
    expect((await getKanji(db, "丂"))?.meanings.fr).toEqual([]);
    await applyKanjiTranslations(db);
    expect((await getKanji(db, "丂"))?.meanings.fr).toEqual(["obstacle"]);
  });
});

describe("saved translations", () => {
  it("saves machine translations to files and restores them", async () => {
    const dir = await mkdtemp(join(tmpdir(), "kakehashi-saved-"));
    const saved = await saveTranslations(db, dir);
    expect(saved.entries).toBeGreaterThan(0);
    expect(saved.kanji).toBeGreaterThan(0);

    await db.delete(schema.entryTranslations);
    await db.delete(schema.kanjiTranslations);
    await loadTranslations(db, dir);

    expect((await getEntry(db, 1583120, "fr"))?.senses.fr[0]?.machineModel).toBe("test");
    expect((await getKanji(db, "丂"))?.frModel).toBe("files-test");
  });
});

describe("word frequencies and expressions", () => {
  it("ranks entries by newspaper usage and lists the expressions made with their kanji", async () => {
    const rain = (await top("rain"))[0];
    const cat = (await top("cat"))[0];
    expect(rain?.kanji[0]).toBe("雨");
    expect(cat?.kanji[0]).toBe("猫");
    await loadFrequencies(db, "newspapers", [
      { term: "雨", reading: "アメ", rank: 1, usage: 0.0068 },
      { term: "猫", reading: "ネコ", rank: 2, usage: 0.0012 },
    ]);
    await loadFrequencies(db, "anime", [{ term: "猫", reading: "ねこ", rank: 912, usage: null }]);
    const rainDetails = await getEntry(db, rain?.id ?? 0, "en");
    expect(rainDetails?.frequencies).toEqual([{ source: "newspapers", rank: 1, usage: 0.0068 }]);
    expect(rainDetails?.expressions.map((x) => x.kanji)).toEqual(["雨降って地固まる"]);
    expect((await getEntry(db, cat?.id ?? 0, "en"))?.frequencies).toEqual([
      { source: "anime", rank: 912, usage: null },
      { source: "newspapers", rank: 2, usage: 0.0012 },
    ]);
    expect((await getEntry(db, cat?.id ?? 0, "en"))?.expressions).toEqual([]);
  });
});

describe("ordering by frequency", () => {
  it("puts the more frequent word first, even when JMdict ranks the other one higher", async () => {
    // 猫 has the better JMdict rank here, but キャット is far more common in anime.
    await loadFrequencies(db, "newspapers", []);
    await loadFrequencies(db, "anime", [
      { term: "キャット", reading: null, rank: 50, usage: null },
      { term: "猫", reading: "ネコ", rank: 912, usage: null },
    ]);
    expect((await top("cat")).map((r) => r.kanji[0] ?? r.readings[0])).toEqual([
      "キャット",
      "猫",
      "猫舌",
    ]);
  });
});

describe("a part-of-speech filter alone", () => {
  it("lists the expressions of the dictionary (#exp)", async () => {
    const results = await top("#exp");
    expect(results.map((r) => r.kanji[0])).toContain("雨降って地固まる");
    expect(results.every((r) => r.senses.some((s) => s.partsOfSpeech.includes("exp")))).toBe(true);
    expect(results.every((r) => r.match.kind === "filter")).toBe(true);
  });
});

describe("the yoji filter", () => {
  it("keeps only common words, those with a JMdict priority rank (#commun)", async () => {
    const common = await top("#commun");
    expect(common.length).toBeGreaterThan(0);
    expect(common.every((r) => r.rank < 1000)).toBe(true);
    expect((await top("cat #commun")).map((r) => r.kanji[0])).toContain("猫");
  });

  it("lists the four-character idioms (#yoji), which JMdict tags as misc", async () => {
    const results = await top("#yoji");
    expect(results.map((r) => r.kanji[0])).toEqual(["一石二鳥"]);
    expect(await top("two birds #yoji")).toHaveLength(1);
    expect(await top("two birds #verb")).toEqual([]);
  });
});

describe("furigana per word", () => {
  it("gives the entry the split of its reading into kanji groups", async () => {
    await loadFurigana(
      db,
      (async function* () {
        yield "雨降って地固まる|あめふってじかたまる|0:あめ;1:ふ;4:じ;5:かた";
      })(),
    );
    const id = (await top("#exp")).find((r) => r.kanji[0] === "雨降って地固まる")?.id ?? 0;
    expect((await getEntry(db, id, "en"))?.furigana).toEqual([
      { text: "雨", reading: "あめ" },
      { text: "降", reading: "ふ" },
      { text: "って" },
      { text: "地", reading: "じ" },
      { text: "固", reading: "かた" },
      { text: "まる" },
    ]);
  });
});

describe("sentence translations through files", () => {
  it("translates sentences without French, never Tatoeba's, and keeps them across re-imports", async () => {
    const candidates = await findSentenceCandidates(db);
    const ids = candidates.map((c) => c.id);
    expect(ids).toContain(103); // おしゃべりが好き。 has no French
    expect(ids).not.toContain(100); // has French from Tatoeba

    const dir = await mkdtemp(join(tmpdir(), "kakehashi-sentences-"));
    const one = candidates.filter((c) => c.id === 103);
    expect(await exportSentenceBatches(dir, one)).toBe(1);
    await writeFile(
      join(dir, "out-001.json"),
      JSON.stringify({ sentences: [{ id: 103, fr: " J'aime bavarder. " }] }),
    );
    expect(await importSentenceBatches(db, dir, "files-test")).toEqual({
      saved: 1,
      rejected: 0,
      missing: 0,
    });
    expect(await applySentenceTranslations(db)).toBe(1);
    const [row] = await db.select().from(schema.sentences).where(eq(schema.sentences.id, 103));
    expect(row).toMatchObject({ fr: "J'aime bavarder.", frModel: "files-test" });

    // A translation of text that has since changed is not applied.
    await db
      .update(schema.sentenceTranslations)
      .set({ sourceHash: "stale" })
      .where(eq(schema.sentenceTranslations.sentenceId, 103));
    await db
      .update(schema.sentences)
      .set({ fr: null, frModel: null })
      .where(eq(schema.sentences.id, 103));
    expect(await applySentenceTranslations(db)).toBe(0);
    expect((await findSentenceCandidates(db)).map((c) => c.id)).toContain(103);
  });
});

describe("sentence statistics", () => {
  it("count each sentence once in its French group, and verified links within linked ones", async () => {
    const stats = await sentenceStats(db);
    expect(stats.total).toBeGreaterThan(0);
    expect(stats.frenchFromTatoeba + stats.frenchMachine + stats.frenchMissing).toBe(stats.total);
    expect(stats.verifiedLinks).toBeLessThanOrEqual(stats.linkedToEntries);
  });
});
