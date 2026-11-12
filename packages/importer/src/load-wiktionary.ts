import { kanaToRomaji, katakanaToHiragana, looseKana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { chunks } from "./chunks";
import { WIKTIONARY_ID_BASE } from "./paths";
import { duplicatesJmdict, type WiktionaryEntry } from "./wiktionary";

const BATCH_SIZE = 500;

/**
 * Loads Wiktionary idioms and proverbs. Their ids start at WIKTIONARY_ID_BASE, so they never
 * collide with JMdict. Re-runnable: this source's rows are replaced, JMdict's are left alone.
 */
export async function loadWiktionary(
  db: Db,
  entries: AsyncIterable<WiktionaryEntry>,
): Promise<number> {
  await deleteOwnRows(db);
  const known = await jmdictForms(db);
  const seen = new Set<string>();
  let count = 0;
  let skipped = 0;
  let batch: (WiktionaryEntry & { id: number })[] = [];
  for await (const entry of entries) {
    const key = `${entry.title}|${entry.reading}`;
    if (seen.has(key) || duplicatesJmdict(entry, known)) {
      skipped++;
      continue;
    }
    seen.add(key);
    batch.push({ ...entry, id: WIKTIONARY_ID_BASE + count });
    count++;
    if (batch.length >= BATCH_SIZE) {
      await insertBatch(db, batch);
      batch = [];
    }
  }
  if (batch.length > 0) await insertBatch(db, batch);
  if (skipped > 0) console.log(`wiktionary: ${skipped} skipped, already in JMdict or repeated`);
  return count;
}

/** Written forms and kana readings of the JMdict entries. */
async function jmdictForms(db: Db): Promise<{ kanji: Set<string>; kana: Set<string> }> {
  const [kanji, kana] = await Promise.all([
    db.execute<{ text: string }>(
      sql`SELECT DISTINCT text FROM entry_kanji WHERE entry_id < ${WIKTIONARY_ID_BASE}`,
    ),
    db.execute<{ hiragana: string }>(
      sql`SELECT DISTINCT hiragana FROM entry_readings WHERE entry_id < ${WIKTIONARY_ID_BASE}`,
    ),
  ]);
  return {
    kanji: new Set(kanji.map((r) => r.text)),
    kana: new Set(kana.map((r) => r.hiragana)),
  };
}

/** Removes the Wiktionary rows, children first. */
async function deleteOwnRows(db: Db): Promise<void> {
  await db.transaction(async (tx) => {
    for (const table of ["glosses", "senses", "entry_readings", "entry_kanji"]) {
      await tx.execute(
        sql`DELETE FROM ${sql.identifier(table)} WHERE entry_id >= ${WIKTIONARY_ID_BASE}`,
      );
    }
    // Entries a user's list still refers to stay (bare); the others go, so no orphans remain.
    await tx.execute(sql`
      DELETE FROM entries e
      WHERE e.id >= ${WIKTIONARY_ID_BASE}
        AND NOT EXISTS (SELECT 1 FROM list_items li WHERE li.entry_id = e.id)`);
  });
}

async function insertBatch(db: Db, batch: (WiktionaryEntry & { id: number })[]): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(schema.entries)
      .values(batch.map((e) => ({ id: e.id, rank: 1000 })))
      .onConflictDoNothing();

    // The written form is the title; kana-only titles have no kanji row.
    const kanjiRows = batch
      .filter((e) => /[一-鿿々〆ヵヶ]/.test(e.title))
      .map((e) => ({ entryId: e.id, position: 0, text: e.title }));
    for (const rows of chunks(kanjiRows)) await tx.insert(schema.entryKanji).values(rows);

    const readingRows = batch.map((e) => {
      const hiragana = katakanaToHiragana(e.reading);
      return {
        entryId: e.id,
        position: 0,
        text: hiragana,
        hiragana,
        romaji: kanaToRomaji(hiragana),
        loose: looseKana(hiragana),
        noKanji: !/[一-鿿々〆ヵヶ]/.test(e.title),
        restrictTo: [] as string[],
        priority: [] as string[],
      };
    });
    for (const rows of chunks(readingRows)) await tx.insert(schema.entryReadings).values(rows);

    const senseRows = batch.map((e) => ({
      entryId: e.id,
      position: 0,
      partsOfSpeech: ["exp"],
      fields: [] as string[],
      misc: [] as string[],
      // The Japanese definitions: shown as a note until English and French are available.
      info: e.definitions.join(" "),
    }));
    const senses = await tx.insert(schema.senses).values(senseRows).returning({
      id: schema.senses.id,
      entryId: schema.senses.entryId,
    });
    const senseIds = new Map(senses.map((s) => [s.entryId, s.id]));

    const glossRows = batch.flatMap((e) => {
      const senseId = senseIds.get(e.id);
      if (senseId === undefined) throw new Error(`Missing sense for Wiktionary entry ${e.id}`);
      return [
        ...e.en.map((text, position) => ({
          senseId,
          entryId: e.id,
          lang: "en" as const,
          position,
          text,
        })),
        ...e.fr.map((text, position) => ({
          senseId,
          entryId: e.id,
          lang: "fr" as const,
          position,
          text,
        })),
      ];
    });
    for (const rows of chunks(glossRows)) await tx.insert(schema.glosses).values(rows);
  });
}
