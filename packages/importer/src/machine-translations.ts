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

/**
 * The Japanese definition of each Wiktionary entry: the note of its sense without glosses. That
 * sense is the source of truth, and it survives re-applying machine translations.
 */
export async function japaneseDefinitions(
  db: Db,
  entryIds: number[],
): Promise<Map<number, string>> {
  const result = new Map<number, string>();
  for (const ids of chunks(entryIds)) {
    const rows = await db.execute<{ entry_id: number; info: string }>(sql`
      SELECT s.entry_id, s.info FROM senses s
      WHERE s.entry_id IN (${sql.join(
        ids.map((id) => sql`${id}`),
        sql`, `,
      )})
        AND s.info IS NOT NULL AND s.info <> ''
        AND NOT EXISTS (SELECT 1 FROM glosses g WHERE g.sense_id = s.id)
      ORDER BY s.entry_id, s.position`);
    for (const r of rows) if (!result.has(r.entry_id)) result.set(r.entry_id, r.info);
  }
  return result;
}

/** A Japanese definition as the single "sense" its English translation is made from. */
export function japaneseSense(definition: string): EnglishSense[] {
  return [{ partsOfSpeech: ["exp"], misc: [], info: null, glosses: [definition] }];
}

/** Identifies the English text a translation was made from. */
export function sourceHash(senses: EnglishSense[]): string {
  return createHash("sha256")
    .update(JSON.stringify(senses.map((s) => s.glosses)))
    .digest("hex")
    .slice(0, 16);
}

/**
 * Copies stored machine translations into senses/glosses (machine = true): English from the
 * Japanese definitions of Wiktionary entries, then French from the English senses (which
 * include those). Skips entries that now have a human translation in that language, and
 * translations made from different text. Re-runnable: previous machine senses are removed first.
 */
export async function applyMachineTranslations(db: Db): Promise<number> {
  await db.execute(
    sql`DELETE FROM senses WHERE id IN (SELECT sense_id FROM glosses WHERE machine)`,
  );
  return (await applyEnglish(db)) + (await applyFrench(db));
}

/** English glosses of Wiktionary entries, put on a sense that keeps the Japanese note. */
async function applyEnglish(db: Db): Promise<number> {
  const translations = await db
    .select()
    .from(schema.entryTranslations)
    .where(
      and(
        eq(schema.entryTranslations.lang, "en"),
        sql`NOT EXISTS (SELECT 1 FROM glosses g WHERE g.entry_id = ${schema.entryTranslations.entryId} AND g.lang = 'en' AND NOT g.machine)`,
      ),
    );
  if (translations.length === 0) return 0;

  const definitions = await japaneseDefinitions(
    db,
    translations.map((t) => t.entryId),
  );
  const current = translations.filter((t) => {
    const definition = definitions.get(t.entryId);
    return (
      definition !== undefined &&
      sourceHash(japaneseSense(definition)) === t.sourceHash &&
      t.senses.length === 1
    );
  });

  let applied = 0;
  for (const batch of chunks(current)) {
    await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(schema.senses)
        .values(
          batch.map((t) => ({
            entryId: t.entryId,
            position: 100,
            partsOfSpeech: ["exp"],
            info: definitions.get(t.entryId) ?? null,
          })),
        )
        .returning({ id: schema.senses.id, entryId: schema.senses.entryId });
      const senseIds = new Map(inserted.map((s) => [s.entryId, s.id]));
      const glossRows = batch.flatMap((t) => {
        const senseId = senseIds.get(t.entryId);
        if (senseId === undefined) throw new Error(`Missing sense for entry ${t.entryId}`);
        return (t.senses[0] ?? []).map((text, position) => ({
          senseId,
          entryId: t.entryId,
          lang: "en" as const,
          position,
          text,
          machine: true,
          machineModel: t.model,
        }));
      });
      for (const rows of chunks(glossRows)) await tx.insert(schema.glosses).values(rows);
    });
    applied += batch.length;
  }
  return applied;
}

/** French glosses, one sense per English sense (the same parts of speech). */
async function applyFrench(db: Db): Promise<number> {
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
