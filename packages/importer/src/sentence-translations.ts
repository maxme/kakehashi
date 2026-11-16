import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { chunks } from "./chunks";

/**
 * French machine translations of example sentences, through files (same workflow as
 * kanji-translations.ts): export batches, a translator writes out-NNN.json, import validates
 * and saves them, apply copies them into `sentences`.
 */

export interface SentenceCandidate {
  id: number;
  ja: string;
  en: string | null;
  hash: string;
}

/** Identifies the Japanese and English text a translation was made from (see schema.ts). */
const HASH = sql`left(md5(s.ja || E'\\n' || coalesce(s.en, '')), 16)`;

/**
 * Sentences without French from Tatoeba and without an up-to-date translation. Sentences of
 * the most common words come first (they are the ones shown), then the shortest.
 */
export async function findSentenceCandidates(db: Db, limit?: number) {
  const rows = await db.execute<{ id: number; ja: string; en: string | null; hash: string }>(sql`
    SELECT s.id, s.ja, s.en, ${HASH} AS hash
    FROM sentences s
      LEFT JOIN sentence_translations t ON t.sentence_id = s.id AND t.lang = 'fr'
    WHERE (s.fr IS NULL OR s.fr_model IS NOT NULL)
      AND t.source_hash IS DISTINCT FROM ${HASH}
    ORDER BY (
        SELECT min(e.rank) FROM entry_sentences es JOIN entries e ON e.id = es.entry_id
        WHERE es.sentence_id = s.id
      ) NULLS LAST, length(s.ja), s.id
    ${limit === undefined ? sql`` : sql`LIMIT ${limit}`}`);
  return rows.map((r): SentenceCandidate => ({ id: r.id, ja: r.ja, en: r.en, hash: r.hash }));
}

export const SENTENCE_INSTRUCTIONS = `You translate the example sentences of a Japanese–French dictionary into French.

Each item gives a Japanese sentence ("ja") and, when there is one, its English translation ("en").

For every sentence, write one natural French translation:
- Translate the Japanese sentence; use the English translation only as a guide to its meaning.
- Write natural, correct French (spelling, accents, agreement, punctuation with the usual French spaces before « ? ! : ; »), in the same register as the Japanese (polite, casual…).
- Keep names as they are. Do not add explanations, notes or alternatives: one sentence in, one translation out.

Example input:
[{"id":1,"ja":"猫が魚を食べた。","en":"The cat ate the fish."},{"id":2,"ja":"明日は雨だろう。","en":"It will probably rain tomorrow."}]

Example answer:
{"sentences":[{"id":1,"fr":"Le chat a mangé le poisson."},{"id":2,"fr":"Il pleuvra sans doute demain."}]}

Answer with JSON only: {"sentences": [{"id": <id>, "fr": "..."}, ...]}`;

const Output = z.object({
  sentences: z.array(z.object({ id: z.number().int(), fr: z.string() })),
});

export function parseSentenceOutput(text: string, candidates: SentenceCandidate[]) {
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const translations: { sentenceId: number; sourceHash: string; text: string }[] = [];
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { translations, rejected: [...byId.keys()] };
  }
  const parsed = Output.safeParse(json);
  if (parsed.success) {
    for (const t of parsed.data.sentences) {
      const c = byId.get(t.id);
      const fr = t.fr.trim();
      if (!c || !fr) continue;
      translations.push({ sentenceId: c.id, sourceHash: c.hash, text: fr });
      byId.delete(t.id);
    }
  }
  return { translations, rejected: [...byId.keys()] };
}

export async function exportSentenceBatches(
  dir: string,
  candidates: SentenceCandidate[],
  size = 200,
) {
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "INSTRUCTIONS.md"), `${SENTENCE_INSTRUCTIONS}\n`);
  let count = 0;
  for (let i = 0; i < candidates.length; i += size) {
    const group = candidates.slice(i, i + size);
    const input = group.map(({ hash: _, ...item }) => item);
    const name = `batch-${String(++count).padStart(3, "0")}.json`;
    await writeFile(join(dir, name), JSON.stringify({ input, candidates: group }, null, 1));
  }
  return count;
}

export async function saveSentenceTranslations(
  db: Db,
  model: string,
  rows: { sentenceId: number; sourceHash: string; text: string }[],
) {
  for (const chunk of chunks(rows)) {
    await db
      .insert(schema.sentenceTranslations)
      .values(chunk.map((t) => ({ ...t, lang: "fr" as const, model })))
      .onConflictDoUpdate({
        target: [schema.sentenceTranslations.sentenceId, schema.sentenceTranslations.lang],
        set: {
          sourceHash: sql`excluded.source_hash`,
          text: sql`excluded.text`,
          model: sql`excluded.model`,
          createdAt: sql`now()`,
        },
      });
  }
}

export async function importSentenceBatches(db: Db, dir: string, model: string) {
  let saved = 0;
  let rejected = 0;
  let missing = 0;
  const batches = (await readdir(dir)).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
  for (const name of batches) {
    const { candidates } = JSON.parse(await readFile(join(dir, name), "utf8")) as {
      candidates: SentenceCandidate[];
    };
    let output: string;
    try {
      output = await readFile(join(dir, name.replace("batch-", "out-")), "utf8");
    } catch {
      missing += candidates.length;
      continue;
    }
    const result = parseSentenceOutput(output, candidates);
    await saveSentenceTranslations(db, model, result.translations);
    saved += result.translations.length;
    rejected += result.rejected.length;
  }
  return { saved, rejected, missing };
}

/**
 * Copies current translations into sentences.fr (with fr_model) for sentences without French
 * from Tatoeba. Re-runnable; run after each sentence import.
 */
export async function applySentenceTranslations(db: Db): Promise<number> {
  const rows = await db.execute<{ id: number }>(sql`
    UPDATE sentences s SET fr = t.text, fr_model = t.model
    FROM sentence_translations t
    WHERE t.sentence_id = s.id AND t.lang = 'fr'
      AND (s.fr IS NULL OR s.fr_model IS NOT NULL)
      AND t.source_hash = ${HASH}
    RETURNING s.id`);
  return rows.length;
}
