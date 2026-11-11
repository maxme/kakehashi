import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { chunks } from "./chunks";

/**
 * French machine translations of kanji meanings, through files (see translate-files.ts for
 * the same workflow on dictionary entries): export batches, a translator writes
 * out-NNN.json, import validates and saves them, apply copies them into `kanji`.
 */

export interface KanjiCandidate {
  kanji: string;
  meanings: string[];
  on: string[];
  kun: string[];
  hash: string;
}

const hashOf = (meanings: string[]) =>
  createHash("sha256").update(JSON.stringify(meanings)).digest("hex").slice(0, 16);

/**
 * Kanji with English meanings but no French from KANJIDIC2 and no up-to-date translation:
 * jōyō (graded) kanji first, then by newspaper frequency, then the rest.
 */
export async function findKanjiCandidates(db: Db, limit?: number): Promise<KanjiCandidate[]> {
  const rows = await db.execute<{
    literal: string;
    meanings_en: string[];
    on_readings: string[];
    kun_readings: string[];
    hash: string | null;
  }>(sql`
    SELECT k.literal, k.meanings_en, k.on_readings, k.kun_readings, t.source_hash AS hash
    FROM kanji k
      LEFT JOIN kanji_translations t ON t.literal = k.literal AND t.lang = 'fr'
    WHERE cardinality(k.meanings_en) > 0
      AND (cardinality(k.meanings_fr) = 0 OR k.meanings_fr_model IS NOT NULL)
    ORDER BY k.grade IS NULL, k.frequency IS NULL, k.frequency, k.literal`);
  const candidates: KanjiCandidate[] = [];
  for (const r of rows) {
    const hash = hashOf(r.meanings_en);
    if (r.hash === hash) continue;
    candidates.push({
      kanji: r.literal,
      meanings: r.meanings_en,
      on: r.on_readings,
      kun: r.kun_readings,
      hash,
    });
    if (limit !== undefined && candidates.length >= limit) break;
  }
  return candidates;
}

export const KANJI_INSTRUCTIONS = `You translate the meanings of kanji into French, for the kanji pages of a Japanese–French dictionary.

Each item gives a kanji, its English meanings (KANJIDIC2 keywords) and its on and kun readings.

For every kanji, write the French meanings a good kanji dictionary would give:
- One French keyword or short phrase per meaning, in the same order; merge English meanings that have the same French translation, and drop none that differ.
- Keep them short, as keywords: no articles, infinitive for verbs, masculine singular for adjectives.
- Use the readings and the kanji itself to pick the right French sense (the English is only a guide; "bank" for 岸 is « rive », not « banque »).
- Keep KANJIDIC2 notes in parentheses, translated: "(kokuji)" stays « (kokuji) », "(as in …)" becomes « (comme dans …) ».
- Write correct French: spelling, accents, no English words left.

Example input:
[{"kanji":"岸","meanings":["beach","shore","coast"],"on":["ガン"],"kun":["きし"]},{"kanji":"働","meanings":["work","(kokuji)"],"on":["ドウ"],"kun":["はたら.く"]}]

Example answer:
{"kanji":[{"kanji":"岸","meanings":["plage","rive","côte"]},{"kanji":"働","meanings":["travailler","(kokuji)"]}]}

Answer with JSON only: {"kanji": [{"kanji": "<kanji>", "meanings": ["...", ...]}, ...]}`;

const Output = z.object({
  kanji: z.array(z.object({ kanji: z.string(), meanings: z.array(z.string()) })),
});

export function parseKanjiOutput(text: string, candidates: KanjiCandidate[]) {
  const byKanji = new Map(candidates.map((c) => [c.kanji, c]));
  const translations: { literal: string; sourceHash: string; meanings: string[] }[] = [];
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { translations, rejected: [...byKanji.keys()] };
  }
  const parsed = Output.safeParse(json);
  if (parsed.success) {
    for (const t of parsed.data.kanji) {
      const c = byKanji.get(t.kanji);
      const meanings = [...new Set(t.meanings.map((m) => m.trim()).filter(Boolean))];
      if (!c || meanings.length === 0) continue;
      translations.push({ literal: c.kanji, sourceHash: c.hash, meanings });
      byKanji.delete(t.kanji);
    }
  }
  return { translations, rejected: [...byKanji.keys()] };
}

export async function exportKanjiBatches(dir: string, candidates: KanjiCandidate[], size = 250) {
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "INSTRUCTIONS.md"), `${KANJI_INSTRUCTIONS}\n`);
  let count = 0;
  for (let i = 0; i < candidates.length; i += size) {
    const group = candidates.slice(i, i + size);
    const input = group.map(({ hash: _, ...item }) => item);
    const name = `batch-${String(++count).padStart(3, "0")}.json`;
    await writeFile(join(dir, name), JSON.stringify({ input, candidates: group }, null, 1));
  }
  return count;
}

export async function importKanjiBatches(db: Db, dir: string, model: string) {
  let saved = 0;
  let rejected = 0;
  let missing = 0;
  const batches = (await readdir(dir)).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
  for (const name of batches) {
    const { candidates } = JSON.parse(await readFile(join(dir, name), "utf8")) as {
      candidates: KanjiCandidate[];
    };
    let output: string;
    try {
      output = await readFile(join(dir, name.replace("batch-", "out-")), "utf8");
    } catch {
      missing += candidates.length;
      continue;
    }
    const result = parseKanjiOutput(output, candidates);
    for (const rows of chunks(result.translations)) {
      await db
        .insert(schema.kanjiTranslations)
        .values(rows.map((t) => ({ ...t, lang: "fr" as const, model })))
        .onConflictDoUpdate({
          target: [schema.kanjiTranslations.literal, schema.kanjiTranslations.lang],
          set: {
            sourceHash: sql`excluded.source_hash`,
            meanings: sql`excluded.meanings`,
            model: sql`excluded.model`,
            createdAt: sql`now()`,
          },
        });
    }
    saved += result.translations.length;
    rejected += result.rejected.length;
  }
  return { saved, rejected, missing };
}

/**
 * Copies current translations into kanji.meaningsFr for kanji whose KANJIDIC2 data has no
 * French (or a previous machine translation). Re-runnable; run after each kanji import.
 */
export async function applyKanjiTranslations(db: Db): Promise<number> {
  const rows = await db.execute<{
    literal: string;
    meanings_en: string[];
    source_hash: string;
    meanings: string[];
    model: string;
  }>(sql`
    SELECT k.literal, k.meanings_en, t.source_hash, t.meanings, t.model
    FROM kanji k JOIN kanji_translations t ON t.literal = k.literal AND t.lang = 'fr'
    WHERE cardinality(k.meanings_fr) = 0 OR k.meanings_fr_model IS NOT NULL`);
  // Skip translations made from English meanings that have since changed.
  const current = rows.filter((r) => hashOf(r.meanings_en) === r.source_hash);
  await db.transaction(async (tx) => {
    for (const r of current) {
      await tx.execute(sql`
        UPDATE kanji SET meanings_fr = ${sql`ARRAY[${sql.join(
          r.meanings.map((m) => sql`${m}`),
          sql`, `,
        )}]::text[]`}, meanings_fr_model = ${r.model}
        WHERE literal = ${r.literal}`);
    }
  });
  return current.length;
}
