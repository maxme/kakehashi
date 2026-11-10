import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { chunks } from "./chunks";
import { type EnglishSense, englishSenses, sourceHash } from "./machine-translations";

/** Entries per request: small local models skip or mix up entries in longer lists. */
const ENTRIES_PER_REQUEST = 6;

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

Each entry gives the Japanese word (written form and reading) and its English senses, each sense being a list of English glosses.

For every sense, write the French glosses a good bilingual dictionary would give:
- Translate the meaning of the Japanese word, using the English glosses and the Japanese word itself to pick the right French sense (the English is only a guide; "bank" for 土手 is « berge », not « banque »).
- Keep glosses short, as dictionary equivalents, not sentences. Use the infinitive for verbs.
- Write everything in correct French: no English words left (translate "esp." as « surtout », "e.g." as « p. ex. »), with correct genders and agreement.
- Translate parenthetical notes too, keeping them in parentheses.
- Keep names that have no French equivalent as they are.
- Return exactly one list of French glosses per English sense, in the same order, and every entry id you were given.

Answer with JSON only: {"entries": [{"id": <id>, "senses": [["...", "..."], ...]}]}`;

/** JSON schema the model's output must follow (where the server supports it). */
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
      },
    },
  },
  required: ["entries"],
} as const;

const Response = z.object({
  entries: z.array(z.object({ id: z.number().int(), senses: z.array(z.array(z.string())) })),
});

/**
 * Request body for an OpenAI-compatible /v1/chat/completions endpoint, which local
 * servers share: MTPLX, mlx_lm.server, LM Studio, Ollama. Servers that ignore
 * `response_format` still get the JSON shape from the instructions; Qwen-style
 * "thinking" is turned off where the server honours `chat_template_kwargs`.
 */
export function chatRequest(model: string, entries: Candidate[]) {
  const input = entries.map((e) => ({
    id: e.id,
    word: e.headword === e.reading ? e.reading : `${e.headword} (${e.reading})`,
    senses: e.senses.map((s) => s.glosses),
  }));
  return {
    model,
    stream: false,
    temperature: 0,
    response_format: {
      type: "json_schema",
      json_schema: { name: "translations", schema: OUTPUT_SCHEMA },
    },
    chat_template_kwargs: { enable_thinking: false },
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: JSON.stringify(input) },
    ],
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
  let json: unknown;
  try {
    json = JSON.parse(extractJson(text));
  } catch {
    return { translations: [], rejected: [...byId.keys()] };
  }
  const parsed = Response.safeParse(json);
  const translations: Translation[] = [];
  if (parsed.success) {
    for (const t of parsed.data.entries) {
      const entry = byId.get(t.id);
      const senses = t.senses.map((g) => [...new Set(g.map((s) => s.trim()).filter(Boolean))]);
      if (!entry || senses.length !== entry.senses.length || senses.some((g) => g.length === 0)) {
        continue;
      }
      translations.push({ entryId: t.id, sourceHash: entry.hash, senses });
      byId.delete(t.id);
    }
  }
  return { translations, rejected: [...byId.keys()] };
}

/** The JSON in a model reply, without reasoning blocks or Markdown code fences. */
function extractJson(text: string): string {
  const noThinking = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = noThinking.indexOf("{");
  const end = noThinking.lastIndexOf("}");
  return start === -1 || end < start ? noThinking : noThinking.slice(start, end + 1);
}

async function save(db: Db, model: string, translations: Translation[]) {
  for (const rows of chunks(translations)) {
    await db
      .insert(schema.entryTranslations)
      .values(rows.map((t) => ({ ...t, lang: "fr" as const, model })))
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

async function ask(baseUrl: string, model: string, group: Candidate[]) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(chatRequest(model, group)),
  });
  if (!res.ok) throw new Error(`${baseUrl}: HTTP ${res.status} ${await res.text()}`);
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return parseResponse(body.choices?.[0]?.message?.content ?? "", group);
}

/**
 * Translates with a local model (free, offline) behind an OpenAI-compatible server, a
 * few entries per request; entries the model gets wrong are retried once on their own.
 * Each response is saved as it arrives, so an interrupted run loses at most one request
 * and the next run picks up where it stopped.
 */
export async function translateLocally(
  db: Db,
  entries: Candidate[],
  {
    model,
    baseUrl,
    log = console.log,
  }: { model: string; baseUrl: string; log?: (s: string) => void },
) {
  let saved = 0;
  let rejected = 0;
  const started = Date.now();
  for (let i = 0; i < entries.length; i += ENTRIES_PER_REQUEST) {
    const group = entries.slice(i, i + ENTRIES_PER_REQUEST);
    const result = await ask(baseUrl, model, group);
    const translations = [...result.translations];
    for (const id of result.rejected) {
      const retry = await ask(
        baseUrl,
        model,
        group.filter((e) => e.id === id),
      );
      translations.push(...retry.translations);
      rejected += retry.rejected.length;
    }
    await save(db, model, translations);
    saved += translations.length;

    const done = i + group.length;
    const perEntry = (Date.now() - started) / done;
    const left = Math.round((perEntry * (entries.length - done)) / 60_000);
    log(`${done}/${entries.length} (${saved} saved, ${rejected} rejected), ~${left} min left`);
  }
  return { saved, rejected };
}
