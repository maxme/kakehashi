import { createHash } from "node:crypto";
import { type Db, schema } from "@kakehashi/db";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { chunks } from "./chunks";

export interface EnglishSense {
  partsOfSpeech: string[];
  /** JMdict usage tags (sl, abbr, col…). */
  misc: string[];
  /** JMdict sense note ("when handing something to someone"). */
  info: string | null;
  glosses: string[];
}

/** English senses of each entry, in order: the text machine translations are made from. */
export async function englishSenses(
  db: Db,
  entryIds: number[],
): Promise<Map<number, EnglishSense[]>> {
  const result = new Map<number, EnglishSense[]>();
  for (const ids of chunks(entryIds)) {
    const rows = await db
      .select({
        entryId: schema.glosses.entryId,
        senseId: schema.glosses.senseId,
        partsOfSpeech: schema.senses.partsOfSpeech,
        misc: schema.senses.misc,
        info: schema.senses.info,
        text: schema.glosses.text,
      })
      .from(schema.glosses)
      .innerJoin(schema.senses, eq(schema.senses.id, schema.glosses.senseId))
      .where(and(inArray(schema.glosses.entryId, ids), eq(schema.glosses.lang, "en")))
      .orderBy(
        asc(schema.glosses.entryId),
        asc(schema.senses.position),
        asc(schema.glosses.position),
      );
    let lastSense = -1;
    for (const r of rows) {
      const senses = result.get(r.entryId) ?? [];
      if (r.senseId !== lastSense) {
        senses.push({ partsOfSpeech: r.partsOfSpeech, misc: r.misc, info: r.info, glosses: [] });
      }
      senses.at(-1)?.glosses.push(r.text);
      lastSense = r.senseId;
      result.set(r.entryId, senses);
    }
  }
  return result;
}

/** Identifies the English text a translation was made from. */
export function sourceHash(senses: EnglishSense[]): string {
  return createHash("sha256")
    .update(JSON.stringify(senses.map((s) => s.glosses)))
    .digest("hex")
    .slice(0, 16);
}

/**
 * Copies stored French machine translations into senses/glosses (machine = true), one
 * French sense per English sense with the same parts of speech. Skips entries that now
 * have a human French translation, and translations made from different English text.
 * Re-runnable: previous machine senses are removed first.
 */
export async function applyMachineTranslations(db: Db): Promise<number> {
  await db.execute(
    sql`DELETE FROM senses WHERE id IN (SELECT sense_id FROM glosses WHERE machine)`,
  );
  const translations = await db
    .select()
    .from(schema.entryTranslations)
    .where(
      and(
        eq(schema.entryTranslations.lang, "fr"),
        sql`NOT EXISTS (SELECT 1 FROM glosses g WHERE g.entry_id = ${schema.entryTranslations.entryId} AND g.lang = 'fr')`,
      ),
    );
  if (translations.length === 0) return 0;

  const english = await englishSenses(
    db,
    translations.map((t) => t.entryId),
  );
  const current = translations.filter((t) => {
    const en = english.get(t.entryId);
    return en && sourceHash(en) === t.sourceHash && en.length === t.senses.length;
  });

  let applied = 0;
  for (const batch of chunks(current)) {
    await db.transaction(async (tx) => {
      // After the JMdict senses: they never go beyond a few dozen per entry.
      const senseRows = batch.flatMap((t) =>
        t.senses.map((_, i) => ({
          entryId: t.entryId,
          position: 100 + i,
          partsOfSpeech: english.get(t.entryId)?.[i]?.partsOfSpeech ?? [],
        })),
      );
      const ids = new Map<string, number>();
      for (const rows of chunks(senseRows)) {
        const inserted = await tx.insert(schema.senses).values(rows).returning({
          id: schema.senses.id,
          entryId: schema.senses.entryId,
          position: schema.senses.position,
        });
        for (const s of inserted) ids.set(`${s.entryId}:${s.position}`, s.id);
      }
      const glossRows = batch.flatMap((t) =>
        t.senses.flatMap((glosses, i) => {
          const senseId = ids.get(`${t.entryId}:${100 + i}`) as number;
          return glosses.map((text, position) => ({
            senseId,
            entryId: t.entryId,
            lang: "fr" as const,
            position,
            text,
            machine: true,
            machineModel: t.model,
          }));
        }),
      );
      for (const rows of chunks(glossRows)) await tx.insert(schema.glosses).values(rows);
    });
    applied += batch.length;
  }
  return applied;
}
