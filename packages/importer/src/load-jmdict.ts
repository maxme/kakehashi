import { kanaToRomaji, katakanaToHiragana, looseKana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { chunks } from "./chunks";
import { type JmdictEntry, rankFromPriorities } from "./jmdict";
import { WIKTIONARY_ID_BASE } from "./paths";

const BATCH_SIZE = 500;
/**
 * Loads JMdict entries into the dictionary tables. Re-runnable: detail tables are emptied
 * and `entries` is upserted, so rows referenced by user lists are never deleted.
 */
export async function loadJmdict(db: Db, entries: AsyncIterable<JmdictEntry>): Promise<number> {
  // Only JMdict's rows: Wiktionary entries (ids from WIKTIONARY_ID_BASE) are left alone.
  await db.transaction(async (tx) => {
    for (const table of ["glosses", "senses", "entry_readings", "entry_kanji"]) {
      await tx.execute(
        sql`DELETE FROM ${sql.identifier(table)} WHERE entry_id < ${WIKTIONARY_ID_BASE}`,
      );
    }
  });

  let count = 0;
  let batch: JmdictEntry[] = [];
  for await (const entry of entries) {
    batch.push(entry);
    if (batch.length >= BATCH_SIZE) {
      await insertBatch(db, batch);
      count += batch.length;
      batch = [];
    }
  }
  if (batch.length > 0) {
    await insertBatch(db, batch);
    count += batch.length;
  }
  return count;
}

async function insertBatch(db: Db, batch: JmdictEntry[]): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(schema.entries)
      .values(
        batch.map((e) => ({
          id: e.id,
          rank: rankFromPriorities([
            ...e.kanji.flatMap((k) => k.priority),
            ...e.readings.flatMap((r) => r.priority),
          ]),
        })),
      )
      .onConflictDoUpdate({ target: schema.entries.id, set: { rank: sql`excluded.rank` } });

    const kanjiRows = batch.flatMap((e) =>
      e.kanji.map((k, position) => ({ entryId: e.id, position, ...k })),
    );
    for (const rows of chunks(kanjiRows)) await tx.insert(schema.entryKanji).values(rows);

    const readingRows = batch.flatMap((e) =>
      e.readings.map((r, position) => {
        const hiragana = katakanaToHiragana(r.text);
        return {
          entryId: e.id,
          position,
          text: r.text,
          hiragana,
          romaji: kanaToRomaji(hiragana),
          loose: looseKana(hiragana),
          noKanji: r.noKanji,
          restrictTo: r.restrictTo,
          priority: r.priority,
        };
      }),
    );
    for (const rows of chunks(readingRows)) await tx.insert(schema.entryReadings).values(rows);

    const senseRows = batch.flatMap((e) =>
      e.senses.map((s, position) => ({
        entryId: e.id,
        position,
        partsOfSpeech: s.partsOfSpeech,
        fields: s.fields,
        misc: s.misc,
        info: s.info,
      })),
    );
    const senseIds = new Map<string, number>();
    for (const rows of chunks(senseRows)) {
      const inserted = await tx.insert(schema.senses).values(rows).returning({
        id: schema.senses.id,
        entryId: schema.senses.entryId,
        position: schema.senses.position,
      });
      for (const s of inserted) senseIds.set(`${s.entryId}:${s.position}`, s.id);
    }

    const glossRows = batch.flatMap((e) =>
      e.senses.flatMap((s, sensePosition) => {
        const senseId = senseIds.get(`${e.id}:${sensePosition}`);
        if (senseId === undefined) throw new Error(`Missing sense id for entry ${e.id}`);
        return s.glosses.map((g, position) => ({ senseId, entryId: e.id, position, ...g }));
      }),
    );
    for (const rows of chunks(glossRows)) await tx.insert(schema.glosses).values(rows);
  });
}
