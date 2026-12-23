import { mkdirSync, rmSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { fold, looseKana } from "@kakehashi/core";
import { createDb } from "@kakehashi/db";

/**
 * Writes the offline dictionary of the Android app: one SQLite file with the words, readings,
 * senses (English and French glosses), kanji, furigana, JLPT and frequency badges, and example
 * sentences. The app reads it with SQL; the search logic is in apps/android.
 *
 * Usage: pnpm export:android   (env: DATABASE_URL, ANDROID_OUT, SENTENCES_PER_ENTRY)
 */
const outFile = process.env.ANDROID_OUT
  ? process.env.ANDROID_OUT
  : fileURLToPath(
      new URL("../../../apps/android/app/src/main/assets/dictionary.db", import.meta.url),
    );
const sentencesPerEntry = Number(process.env.SENTENCES_PER_ENTRY ?? 3);
/** Array columns are stored joined by this separator (never found in dictionary text). */
const SEP = "\u001f";

const db = createDb();
const pg = db.$client;

mkdirSync(dirname(outFile), { recursive: true });
rmSync(outFile, { force: true });
const out = new DatabaseSync(outFile);
out.exec(`
  PRAGMA journal_mode = OFF;
  PRAGMA synchronous = OFF;
  CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE entries(id INTEGER PRIMARY KEY, rank INTEGER NOT NULL, jlpt INTEGER, frequency INTEGER);
  CREATE INDEX entries_rank ON entries(rank, id);
  CREATE TABLE kanji(entry_id INTEGER NOT NULL, position INTEGER NOT NULL, text TEXT NOT NULL, info TEXT NOT NULL);
  CREATE INDEX kanji_text ON kanji(text);
  CREATE INDEX kanji_entry ON kanji(entry_id);
  CREATE TABLE readings(entry_id INTEGER NOT NULL, position INTEGER NOT NULL, text TEXT NOT NULL,
    hiragana TEXT NOT NULL, romaji TEXT NOT NULL, no_kanji INTEGER NOT NULL, restrict_to TEXT NOT NULL, loose TEXT NOT NULL);
  CREATE INDEX readings_hiragana ON readings(hiragana);
  CREATE INDEX readings_loose ON readings(loose);
  CREATE INDEX readings_entry ON readings(entry_id);
  CREATE TABLE senses(id INTEGER PRIMARY KEY, entry_id INTEGER NOT NULL, position INTEGER NOT NULL,
    pos TEXT NOT NULL, misc TEXT NOT NULL, info TEXT);
  CREATE INDEX senses_entry ON senses(entry_id);
  CREATE TABLE glosses(sense_id INTEGER NOT NULL, entry_id INTEGER NOT NULL, lang TEXT NOT NULL,
    position INTEGER NOT NULL, text TEXT NOT NULL);
  CREATE INDEX glosses_entry ON glosses(entry_id);
  CREATE INDEX glosses_text ON glosses(text COLLATE NOCASE);
  CREATE TABLE gloss_words(lang TEXT NOT NULL, word TEXT NOT NULL, entry_id INTEGER NOT NULL,
    later INTEGER NOT NULL, PRIMARY KEY(lang, word, entry_id)) WITHOUT ROWID;
  CREATE TABLE kanji_info(literal TEXT PRIMARY KEY, meanings_en TEXT NOT NULL, meanings_fr TEXT NOT NULL,
    on_readings TEXT NOT NULL, kun_readings TEXT NOT NULL, nanori TEXT NOT NULL, jlpt INTEGER, grade INTEGER, stroke_count INTEGER, frequency INTEGER);
  CREATE TABLE furigana(kanji TEXT NOT NULL, reading TEXT NOT NULL, segments TEXT NOT NULL,
    PRIMARY KEY(kanji, reading));
  CREATE TABLE sentences(id INTEGER PRIMARY KEY, ja TEXT NOT NULL, en TEXT, fr TEXT, furigana TEXT);
  CREATE TABLE kanji_trees(literal TEXT PRIMARY KEY, tree TEXT NOT NULL);
  CREATE TABLE kanji_chars(literal TEXT NOT NULL, entry_id INTEGER NOT NULL, PRIMARY KEY(literal, entry_id)) WITHOUT ROWID;
  CREATE TABLE entry_sentences(entry_id INTEGER NOT NULL, sentence_id INTEGER NOT NULL, verified INTEGER NOT NULL);
  CREATE INDEX entry_sentences_entry ON entry_sentences(entry_id);
  CREATE TABLE kanji_strokes(literal TEXT NOT NULL, position INTEGER NOT NULL, d TEXT NOT NULL);
  CREATE INDEX kanji_strokes_literal ON kanji_strokes(literal);
  CREATE TABLE kanji_components(literal TEXT NOT NULL, component TEXT NOT NULL);
  CREATE INDEX kanji_components_literal ON kanji_components(literal);
`);

const arr = (values: unknown): string => (Array.isArray(values) ? values.join(SEP) : "");
let count = 0;

/** Streams a Postgres query into a prepared SQLite insert, in one transaction. */
async function copy(
  query: string,
  params: unknown[],
  insert: string,
  map: (row: Record<string, unknown>) => unknown[],
) {
  const statement = out.prepare(insert);
  for await (const chunk of pg.unsafe(query, params as never[]).cursor(2000)) {
    for (const row of chunk) {
      statement.run(...(map(row) as never[]));
      count++;
    }
  }
}

out.exec("BEGIN");
await copy(
  `SELECT e.id, e.rank, e.jlpt, (SELECT min(f.rank) FROM entry_frequencies f WHERE f.entry_id = e.id) AS frequency FROM entries e`,
  [],
  "INSERT INTO entries VALUES (?, ?, ?, ?)",
  (r) => [r.id, r.rank, r.jlpt, r.frequency],
);
await copy(
  `SELECT entry_id, position, text, info FROM entry_kanji ORDER BY entry_id, position`,
  [],
  "INSERT INTO kanji VALUES (?, ?, ?, ?)",
  (r) => [r.entry_id, r.position, r.text, arr(r.info)],
);
await copy(
  `SELECT entry_id, position, text, hiragana, romaji, no_kanji, restrict_to FROM entry_readings ORDER BY entry_id, position`,
  [],
  "INSERT INTO readings VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  (r) => [
    r.entry_id,
    r.position,
    r.text,
    r.hiragana,
    r.romaji,
    r.no_kanji ? 1 : 0,
    arr(r.restrict_to),
    looseKana(String(r.hiragana)),
  ],
);
await copy(
  `SELECT id, entry_id, position, parts_of_speech, misc, info FROM senses`,
  [],
  "INSERT INTO senses VALUES (?, ?, ?, ?, ?, ?)",
  (r) => [r.id, r.entry_id, r.position, arr(r.parts_of_speech), arr(r.misc), r.info],
);
await copy(
  `SELECT sense_id, entry_id, lang, position, text FROM glosses WHERE lang IN ('en', 'fr') ORDER BY sense_id, position`,
  [],
  "INSERT INTO glosses VALUES (?, ?, ?, ?, ?)",
  (r) => [r.sense_id, r.entry_id, r.lang, r.position, r.text],
);
// The words of each gloss, lowercased and without accents (as the web search compares them), so that a
// search by a word of a gloss is an index range (the app cannot scan the glosses with LIKE '% word%' on a phone).
// later = 1 when the word is only in a sense after the first one with a gloss in that language: the web
// ranks the first sense's matches before the others (search.ts findByGloss), so the app does too.
const firstSense = new Map<string, number>();
for (const row of out
  .prepare(
    "SELECT s.entry_id, g.lang, min(s.position) AS first FROM senses s JOIN glosses g ON g.sense_id = s.id GROUP BY s.entry_id, g.lang",
  )
  .all()) {
  firstSense.set(`${row.entry_id}|${row.lang}`, Number(row.first));
}
const wordLater = new Map<string, { lang: string; word: string; entry: number; later: number }>();
for (const row of out
  .prepare(
    "SELECT g.entry_id, g.lang, g.text, s.position AS sense_position FROM glosses g JOIN senses s ON s.id = g.sense_id",
  )
  .all()) {
  const entry = Number(row.entry_id);
  const lang = String(row.lang);
  const later = Number(row.sense_position) > (firstSense.get(`${entry}|${lang}`) ?? 0) ? 1 : 0;
  const words = new Set(
    fold(String(row.text))
      .split(/[\s(),;/]+/)
      .filter(Boolean),
  );
  for (const word of words) {
    const key = `${lang}|${word}|${entry}`;
    const seen = wordLater.get(key);
    if (!seen || later < seen.later) wordLater.set(key, { lang, word, entry, later });
  }
}
const wordInsert = out.prepare("INSERT INTO gloss_words VALUES (?, ?, ?, ?)");
for (const w of wordLater.values()) wordInsert.run(w.lang, w.word, w.entry, w.later);
// Each character of a word's kanji forms, so that a kanji's words are an index lookup (a LIKE '%x%' reads the whole kanji table).
const charInsert = out.prepare("INSERT OR IGNORE INTO kanji_chars VALUES (?, ?)");
for (const row of out.prepare("SELECT entry_id, text FROM kanji").all()) {
  for (const literal of new Set(Array.from(String(row.text))))
    charInsert.run(literal, Number(row.entry_id));
}
await copy(
  `SELECT literal, meanings_en, meanings_fr, on_readings, kun_readings, nanori, jlpt, grade, stroke_count, frequency FROM kanji`,
  [],
  "INSERT INTO kanji_info VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  (r) => [
    r.literal,
    arr(r.meanings_en),
    arr(r.meanings_fr),
    arr(r.on_readings),
    arr(r.kun_readings),
    arr(r.nanori),
    r.jlpt,
    r.grade,
    r.stroke_count,
    r.frequency,
  ],
);
await copy(
  `SELECT kanji, reading, segments FROM word_furigana`,
  [],
  "INSERT INTO furigana VALUES (?, ?, ?)",
  (r) => [r.kanji, r.reading, JSON.stringify(r.segments)],
);
// The sentences of each entry (verified ones first), a few per entry.
await copy(
  `SELECT entry_id, sentence_id, verified FROM (
     SELECT es.entry_id, es.sentence_id, es.verified,
            row_number() OVER (PARTITION BY es.entry_id ORDER BY es.verified DESC, es.sentence_id) AS n
     FROM entry_sentences es) t WHERE n <= $1`,
  [sentencesPerEntry],
  "INSERT INTO entry_sentences VALUES (?, ?, ?)",
  (r) => [r.entry_id, r.sentence_id, r.verified ? 1 : 0],
);
await copy(
  `SELECT DISTINCT s.id, s.ja, s.en, s.fr, s.furigana FROM sentences s
   JOIN entry_sentences es ON es.sentence_id = s.id`,
  [],
  "INSERT INTO sentences VALUES (?, ?, ?, ?, ?)",
  (r) => [r.id, r.ja, r.en, r.fr, r.furigana ? JSON.stringify(r.furigana) : null],
);
// Stroke order: the path data of each stroke of the KanjiVG drawing, in drawing order.
const strokeInsert = out.prepare("INSERT INTO kanji_strokes VALUES (?, ?, ?)");
for await (const chunk of pg
  .unsafe("SELECT literal, stroke_svg FROM kanji WHERE stroke_svg IS NOT NULL")
  .cursor(500)) {
  for (const row of chunk) {
    const paths = [...String(row.stroke_svg).matchAll(/<path[^>]*?\sd="([^"]+)"/g)].map(
      (m) => m[1] ?? "",
    );
    paths.forEach((d, position) => {
      strokeInsert.run(String(row.literal), position, d);
      count++;
    });
  }
}
// The component tree of each kanji (KanjiVG), as JSON: { element, children: [...] }.
await copy(
  `SELECT literal, component_tree FROM kanji WHERE component_tree IS NOT NULL`,
  [],
  "INSERT INTO kanji_trees VALUES (?, ?)",
  (r) => [r.literal, JSON.stringify(r.component_tree)],
);
// The components of each kanji (KRADFILE), for the kanji page.
await copy(
  `SELECT kanji, component FROM kanji_components`,
  [],
  "INSERT INTO kanji_components VALUES (?, ?)",
  (r) => [r.kanji, r.component],
);
out.exec("COMMIT");

out.prepare("INSERT INTO meta VALUES ('generated_at', ?)").run(new Date().toISOString());
out.prepare("INSERT INTO meta VALUES ('schema', '1')").run();
out.exec("VACUUM");
out.close();
await pg.end();

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
console.log(`${count} rows → ${outFile} (${mb(statSync(outFile).size)})`);
