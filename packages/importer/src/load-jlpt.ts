import { readFile } from "node:fs/promises";
import { type Db, schema } from "@kakehashi/db";
import { eq, sql } from "drizzle-orm";

/** One CSV record: fields separated by commas, a quoted field may hold commas and doubled quotes. */
export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      fields.push(field);
      field = "";
    } else field += c;
  }
  fields.push(field);
  return fields;
}

/**
 * JMdict id → JLPT level (1 = N1, the hardest, to 5 = N5) from OpenJLPT's vocab-n*.csv. A word
 * listed at several levels (one of its senses is in an easier list) keeps the hardest level.
 */
export function parseJlptVocab(csvByLevel: Map<number, string>): Map<number, number> {
  const levels = new Map<number, number>();
  for (const [level, text] of csvByLevel) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    const column = parseCsvLine(lines[0] ?? "").indexOf("jmdict_id");
    if (column < 0) throw new Error(`vocab list N${level} has no jmdict_id column`);
    for (const line of lines.slice(1)) {
      const id = Number(parseCsvLine(line)[column]);
      if (!Number.isInteger(id) || id <= 0) continue;
      const current = levels.get(id);
      if (current === undefined || level < current) levels.set(id, level);
    }
  }
  return levels;
}

/** Sets entries.jlpt from the OpenJLPT lists in `dir`, clearing levels the lists no longer give. */
export async function loadJlpt(db: Db, dir: string): Promise<number> {
  const csvByLevel = new Map<number, string>();
  for (let level = 1; level <= 5; level++) {
    csvByLevel.set(level, await readFile(`${dir}/vocab-n${level}.csv`, "utf8"));
  }
  const levels = parseJlptVocab(csvByLevel);
  await db.update(schema.entries).set({ jlpt: null }).where(sql`true`);
  let count = 0;
  for (const [id, level] of levels) {
    const updated = await db
      .update(schema.entries)
      .set({ jlpt: level })
      .where(eq(schema.entries.id, id))
      .returning({ id: schema.entries.id });
    count += updated.length;
  }
  return count;
}
