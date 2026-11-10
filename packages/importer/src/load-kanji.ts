import { flattenComponents } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { getTableColumns, sql } from "drizzle-orm";
import { chunks } from "./chunks";
import type { KanjidicCharacter } from "./kanjidic";
import { type KanjiVgCharacter, strokesToSvg } from "./kanjivg";

const BATCH_SIZE = 1000;

/** On conflict, overwrite every column except the key with the incoming value. */
const UPDATE_ALL = Object.fromEntries(
  Object.entries(getTableColumns(schema.kanji))
    .filter(([key]) => key !== "literal")
    .map(([key, column]) => [key, sql.raw(`excluded.${column.name}`)]),
);

/**
 * Loads KANJIDIC2 characters, enriched with KanjiVG stroke order and components.
 * Kanji rows are upserted (user lists reference them); components are rebuilt.
 */
export async function loadKanji(
  db: Db,
  characters: AsyncIterable<KanjidicCharacter>,
  strokeData: AsyncIterable<KanjiVgCharacter>,
): Promise<number> {
  const vg = new Map<string, KanjiVgCharacter>();
  for await (const c of strokeData) vg.set(c.literal, c);

  await db.execute(sql`TRUNCATE kanji_components`);
  let count = 0;
  let batch: KanjidicCharacter[] = [];
  const flush = async () => {
    await insertBatch(db, batch, vg);
    count += batch.length;
    batch = [];
  };
  for await (const c of characters) {
    batch.push(c);
    if (batch.length >= BATCH_SIZE) await flush();
  }
  if (batch.length > 0) await flush();
  return count;
}

async function insertBatch(db: Db, batch: KanjidicCharacter[], vg: Map<string, KanjiVgCharacter>) {
  const rows = batch.map((c) => {
    const strokes = vg.get(c.literal);
    return {
      ...c,
      strokeSvg: strokes ? strokesToSvg(strokes.strokes) : null,
      componentTree: strokes?.tree ?? null,
    };
  });
  const components = batch.flatMap((c) => {
    const strokes = vg.get(c.literal);
    return strokes
      ? flattenComponents(strokes.tree).map((component) => ({ kanji: c.literal, component }))
      : [];
  });

  await db.transaction(async (tx) => {
    for (const chunk of chunks(rows)) {
      await tx.insert(schema.kanji).values(chunk).onConflictDoUpdate({
        target: schema.kanji.literal,
        set: UPDATE_ALL,
      });
    }
    for (const chunk of chunks(components)) await tx.insert(schema.kanjiComponents).values(chunk);
  });
}
