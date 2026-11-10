import type Anthropic from "@anthropic-ai/sdk";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { chunks } from "./chunks";
import { type EnglishSense, englishSenses, sourceHash } from "./machine-translations";

export const MODEL = "claude-opus-5-5";
/** Entries per request: enough to amortise the instructions, small enough to check. */
const ENTRIES_PER_REQUEST = 40;

export interface Candidate {
  id: number;
  headword: string;
  reading: string;
  senses: EnglishSense[];
  hash: string;
}

/**
 * Entries without any French gloss and without an up-to-date machine translation,
 * most common first. `common` limits to JMdict's common-word lists (rank ≤ 100).
 */
export async function findCandidates(
  db: Db,
  { scope, limit }: { scope: "common" | "all"; limit?: number },
): Promise<Candidate[]> {
  const rows = await db.execute<{ id: number; headword: string | null; reading: string }>(sql`
    SELECT e.id,
      (SELECT k.text FROM entry_kanji k WHERE k.entry_id = e.id ORDER BY k.position LIMIT 1) AS headword,
      (SELECT r.text FROM entry_readings r WHERE r.entry_id = e.id ORDER BY r.position LIMIT 1) AS reading
    FROM entries e
    WHERE NOT EXISTS (SELECT 1 FROM glosses g WHERE g.entry_id = e.id AND g.lang = 'fr')
      ${scope === "common" ? sql`AND e.rank <= 100` : sql``}
    ORDER BY e.rank, e.id`);
  const english = await englishSenses(
    db,
    rows.map((r) => r.id),
  );
  const existing = new Map(
    (
      await db
        .select({
          entryId: schema.entryTranslations.entryId,
          hash: schema.entryTranslations.sourceHash,
        })
        .from(schema.entryTranslations)
        .where(sql`${schema.entryTranslations.lang} = 'fr'`)
    ).map((r) => [r.entryId, r.hash]),
  );

  const candidates: Candidate[] = [];
  for (const r of rows) {
    const senses = english.get(r.id);
    if (!senses || senses.length === 0) continue;
    const hash = sourceHash(senses);
    if (existing.get(r.id) === hash) continue;
    candidates.push({
      id: r.id,
      headword: r.headword ?? r.reading,
      reading: r.reading,
      senses,
      hash,
    });
    if (limit !== undefined && candidates.length >= limit) break;
  }
  return candidates;
}

const SYSTEM = `You translate entries of a Japanese–English dictionary into French, for a Japanese–French dictionary.

Each entry gives the Japanese word (written form and reading) and its English senses, each sense being a list of English glosses with its parts of speech (JMdict tags).

For every sense, write the French glosses a good bilingual dictionary would give:
- Translate the meaning of the Japanese word, using the English glosses and the Japanese word itself to pick the right French sense (the English is only a guide; "bank" for 土手 is « berge », not « banque »).
- Keep glosses short, as dictionary equivalents, not sentences. Use the infinitive for verbs, and an adjective for adjectives.
- Translate parenthetical notes too, keeping them in parentheses.
- Keep names, titles and terms that have no French equivalent as they are, with French conventions for transliteration if one is usual.
- Return exactly one list of French glosses per English sense, in the same order, and every entry id you were given.`;

/** JSON schema for structured outputs, mirrored by `Response` below. */
const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    entries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "integer" },
          senses: { type: "array", items: { type: "array", items: { type: "string" } } },
        },
        required: ["id", "senses"],
        additionalProperties: false,
      },
    },
  },
  required: ["entries"],
  additionalProperties: false,
} as const;

const Response = z.object({
  entries: z.array(z.object({ id: z.number().int(), senses: z.array(z.array(z.string())) })),
});

export function requestParams(entries: Candidate[]): Anthropic.MessageCreateParamsNonStreaming {
  const input = entries.map((e) => ({
    id: e.id,
    word: e.headword === e.reading ? e.reading : `${e.headword} (${e.reading})`,
    senses: e.senses.map((s) => ({ pos: s.partsOfSpeech, glosses: s.glosses })),
  }));
  return {
    model: MODEL,
    max_tokens: 16000,
    // Short, well-specified translations: low effort keeps cost down without losing quality.
    output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    system: SYSTEM,
    messages: [{ role: "user", content: JSON.stringify(input) }],
  };
}

export interface Translation {
  entryId: number;
  sourceHash: string;
  senses: string[][];
}

/**
 * Validates a response against the requested entries. An entry is kept only if it has
 * exactly one non-empty list of glosses per English sense; others are left for a retry.
 */
export function parseResponse(
  text: string,
  entries: Candidate[],
): { translations: Translation[]; rejected: number[] } {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const parsed = Response.safeParse(JSON.parse(text));
  const translations: Translation[] = [];
  if (parsed.success) {
    for (const t of parsed.data.entries) {
      const entry = byId.get(t.id);
      const senses = t.senses.map((g) => g.map((s) => s.trim()).filter(Boolean));
      if (!entry || senses.length !== entry.senses.length || senses.some((g) => g.length === 0)) {
        continue;
      }
      translations.push({ entryId: t.id, sourceHash: entry.hash, senses });
      byId.delete(t.id);
    }
  }
  return { translations, rejected: [...byId.keys()] };
}

function responseText(message: Anthropic.Message): string | null {
  if (message.stop_reason !== "end_turn") return null; // refusal, max_tokens…
  const block = message.content.find((b): b is Anthropic.TextBlock => b.type === "text");
  return block?.text ?? null;
}

async function save(db: Db, translations: Translation[]) {
  for (const rows of chunks(translations)) {
    await db
      .insert(schema.entryTranslations)
      .values(rows.map((t) => ({ ...t, lang: "fr" as const, model: MODEL })))
      .onConflictDoUpdate({
        target: [schema.entryTranslations.entryId, schema.entryTranslations.lang],
        set: {
          sourceHash: sql`excluded.source_hash`,
          senses: sql`excluded.senses`,
          model: sql`excluded.model`,
          createdAt: sql`now()`,
        },
      });
  }
}

const groups = (entries: Candidate[]) =>
  Array.from({ length: Math.ceil(entries.length / ENTRIES_PER_REQUEST) }, (_, i) =>
    entries.slice(i * ENTRIES_PER_REQUEST, (i + 1) * ENTRIES_PER_REQUEST),
  );

/** Translates now, one request at a time: for small runs and checking quality. */
export async function translateNow(client: Anthropic, db: Db, entries: Candidate[]) {
  let saved = 0;
  let rejected = 0;
  for (const group of groups(entries)) {
    const message = await client.messages.create(requestParams(group));
    const text = responseText(message);
    const result = text
      ? parseResponse(text, group)
      : { translations: [], rejected: group.map((e) => e.id) };
    await save(db, result.translations);
    saved += result.translations.length;
    rejected += result.rejected.length;
  }
  return { saved, rejected };
}

/**
 * Translates through the Message Batches API (half price; usually done within the hour).
 * Waits for the batch, polling every minute; `batchId` resumes an earlier batch.
 */
export async function translateInBatch(
  client: Anthropic,
  db: Db,
  entries: Candidate[],
  { batchId, log = console.log }: { batchId?: string; log?: (s: string) => void } = {},
) {
  const byRequest = new Map(groups(entries).map((g, i) => [`r${i}`, g]));
  let id = batchId;
  if (!id) {
    const batch = await client.messages.batches.create({
      requests: [...byRequest].map(([custom_id, group]) => ({
        custom_id,
        params: requestParams(group),
      })),
    });
    id = batch.id;
    log(`batch ${id}: ${byRequest.size} requests submitted (resume with --batch ${id})`);
  }
  for (;;) {
    const batch = await client.messages.batches.retrieve(id);
    if (batch.processing_status === "ended") break;
    const c = batch.request_counts;
    log(`batch ${id}: ${c.succeeded} done, ${c.processing} processing`);
    await new Promise((resolve) => setTimeout(resolve, 60_000));
  }

  let saved = 0;
  let rejected = 0;
  for await (const result of await client.messages.batches.results(id)) {
    const group = byRequest.get(result.custom_id);
    if (!group) continue; // resumed with a different candidate list
    const text = result.result.type === "succeeded" ? responseText(result.result.message) : null;
    const parsed = text
      ? parseResponse(text, group)
      : { translations: [], rejected: group.map((e) => e.id) };
    await save(db, parsed.translations);
    saved += parsed.translations.length;
    rejected += parsed.rejected.length;
  }
  return { saved, rejected };
}

/**
 * Rough cost in US dollars, from character counts (about 3 characters per token for this
 * mix of JSON, English and Japanese), at Claude Opus 5.5 prices ($4 / $20 per million
 * tokens), halved for batches. Output is about 1.3× the English glosses, plus thinking.
 */
export function estimateCost(entries: Candidate[], batch: boolean): number {
  const requests = groups(entries);
  const inputChars = requests.reduce(
    (sum, g) => sum + SYSTEM.length + JSON.stringify(requestParams(g).messages).length,
    0,
  );
  const glossChars = entries.reduce((sum, e) => sum + JSON.stringify(e.senses).length, 0);
  const inputTokens = inputChars / 3;
  const outputTokens = (glossChars * 1.3) / 3 + requests.length * 500;
  const dollars = (inputTokens * 4 + outputTokens * 20) / 1_000_000;
  return batch ? dollars / 2 : dollars;
}
