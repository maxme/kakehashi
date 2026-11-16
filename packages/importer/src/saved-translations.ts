import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Db, schema } from "@kakehashi/db";
import { asc, eq, sql } from "drizzle-orm";
import { chunks } from "./chunks";
import { applyKanjiTranslations } from "./kanji-translations";
import { applyMachineTranslations } from "./machine-translations";
import { applySentenceTranslations } from "./sentence-translations";

/**
 * Machine translations saved as versioned JSON Lines files (one object per line, sorted),
 * so they can be restored on another machine without translating again.
 */
const ENTRIES_FILE = "entries-fr.jsonl";
const KANJI_FILE = "kanji-fr.jsonl";
const SENTENCES_FILE = "sentences-fr.jsonl";
/** English translations of Wiktionary idioms, made from their Japanese definitions. */
const ENGLISH_FILE = "entries-en.jsonl";

const toLines = (rows: object[]) => `${rows.map((r) => JSON.stringify(r)).join("\n")}\n`;
const fromLines = <T>(text: string): T[] =>
  text
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as T);

export async function saveTranslations(db: Db, dir: string) {
  await mkdir(dir, { recursive: true });
  const entries = await db
    .select({
      entryId: schema.entryTranslations.entryId,
      sourceHash: schema.entryTranslations.sourceHash,
      senses: schema.entryTranslations.senses,
      model: schema.entryTranslations.model,
    })
    .from(schema.entryTranslations)
    .where(eq(schema.entryTranslations.lang, "fr"))
    .orderBy(asc(schema.entryTranslations.entryId));
  const english = await db
    .select({
      entryId: schema.entryTranslations.entryId,
      sourceHash: schema.entryTranslations.sourceHash,
      senses: schema.entryTranslations.senses,
      model: schema.entryTranslations.model,
    })
    .from(schema.entryTranslations)
    .where(eq(schema.entryTranslations.lang, "en"))
    .orderBy(asc(schema.entryTranslations.entryId));
  await writeFile(join(dir, ENGLISH_FILE), toLines(english));
  const kanji = await db
    .select({
      literal: schema.kanjiTranslations.literal,
      sourceHash: schema.kanjiTranslations.sourceHash,
      meanings: schema.kanjiTranslations.meanings,
      model: schema.kanjiTranslations.model,
    })
    .from(schema.kanjiTranslations)
    .where(eq(schema.kanjiTranslations.lang, "fr"))
    .orderBy(asc(schema.kanjiTranslations.literal));
  const sentences = await db
    .select({
      sentenceId: schema.sentenceTranslations.sentenceId,
      sourceHash: schema.sentenceTranslations.sourceHash,
      text: schema.sentenceTranslations.text,
      model: schema.sentenceTranslations.model,
    })
    .from(schema.sentenceTranslations)
    .where(eq(schema.sentenceTranslations.lang, "fr"))
    .orderBy(asc(schema.sentenceTranslations.sentenceId));
  await writeFile(join(dir, ENTRIES_FILE), toLines(entries));
  await writeFile(join(dir, KANJI_FILE), toLines(kanji));
  await writeFile(join(dir, SENTENCES_FILE), toLines(sentences));
  return {
    entries: entries.length,
    english: english.length,
    kanji: kanji.length,
    sentences: sentences.length,
  };
}

/**
 * Loads saved translations (upsert), then applies them. Run after the JMdict, kanji and
 * sentence imports.
 */
export async function loadTranslations(db: Db, dir: string) {
  type Entry = typeof schema.entryTranslations.$inferInsert;
  type Kanji = typeof schema.kanjiTranslations.$inferInsert;
  type Sentence = typeof schema.sentenceTranslations.$inferInsert;
  const entries = fromLines<Omit<Entry, "lang">>(await readFile(join(dir, ENTRIES_FILE), "utf8"));
  const kanji = fromLines<Omit<Kanji, "lang">>(await readFile(join(dir, KANJI_FILE), "utf8"));
  // Optional: absent until English translations of Wiktionary idioms have been saved once.
  const english = await readFile(join(dir, ENGLISH_FILE), "utf8").then(
    (text) => fromLines<Omit<Entry, "lang">>(text),
    () => [] as Omit<Entry, "lang">[],
  );
  // Optional: absent until sentence translations have been saved once.
  const sentences = await readFile(join(dir, SENTENCES_FILE), "utf8").then(
    (text) => fromLines<Omit<Sentence, "lang">>(text),
    () => [] as Omit<Sentence, "lang">[],
  );
  // Translations of entries or kanji that no longer exist would fail the foreign keys.
  const entryIds = new Set(
    (await db.select({ id: schema.entries.id }).from(schema.entries)).map((r) => r.id),
  );
  const literals = new Set(
    (await db.select({ literal: schema.kanji.literal }).from(schema.kanji)).map((r) => r.literal),
  );
  for (const [lang, rowsAll] of [
    ["fr", entries],
    ["en", english],
  ] as const) {
    for (const rows of chunks(rowsAll.filter((e) => entryIds.has(e.entryId)))) {
      await db
        .insert(schema.entryTranslations)
        .values(rows.map((r) => ({ ...r, lang })))
        .onConflictDoUpdate({
          target: [schema.entryTranslations.entryId, schema.entryTranslations.lang],
          set: {
            sourceHash: sql`excluded.source_hash`,
            senses: sql`excluded.senses`,
            model: sql`excluded.model`,
          },
        });
    }
  }
  for (const rows of chunks(kanji.filter((k) => literals.has(k.literal)))) {
    await db
      .insert(schema.kanjiTranslations)
      .values(rows.map((r) => ({ ...r, lang: "fr" as const })))
      .onConflictDoUpdate({
        target: [schema.kanjiTranslations.literal, schema.kanjiTranslations.lang],
        set: {
          sourceHash: sql`excluded.source_hash`,
          meanings: sql`excluded.meanings`,
          model: sql`excluded.model`,
        },
      });
  }
  // Sentences have no foreign key (they are reloaded on import); stale ones are skipped on apply.
  for (const rows of chunks(sentences)) {
    await db
      .insert(schema.sentenceTranslations)
      .values(rows.map((r) => ({ ...r, lang: "fr" as const })))
      .onConflictDoUpdate({
        target: [schema.sentenceTranslations.sentenceId, schema.sentenceTranslations.lang],
        set: {
          sourceHash: sql`excluded.source_hash`,
          text: sql`excluded.text`,
          model: sql`excluded.model`,
        },
      });
  }
  return {
    entries: await applyMachineTranslations(db),
    kanji: await applyKanjiTranslations(db),
    sentences: await applySentenceTranslations(db),
  };
}
