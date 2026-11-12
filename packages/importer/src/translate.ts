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
  /** A Tatoeba sentence using the word, with its English translation, as context. */
  example?: { ja: string; en: string };
}

/**
 * Entries without a human French gloss and without an up-to-date machine translation,
 * most common first. `common` limits to JMdict's common-word lists (rank ≤ 100);
 * `redo` also includes entries that already have a machine translation.
 */
export async function findCandidates(
  db: Db,
  { scope, limit, redo = false }: { scope: "common" | "all"; limit?: number; redo?: boolean },
): Promise<Candidate[]> {
  const rows = await db.execute<{ id: number; headword: string | null; reading: string }>(sql`
    SELECT e.id,
      (SELECT k.text FROM entry_kanji k WHERE k.entry_id = e.id ORDER BY k.position LIMIT 1) AS headword,
      (SELECT r.text FROM entry_readings r WHERE r.entry_id = e.id ORDER BY r.position LIMIT 1) AS reading
    FROM entries e
    WHERE NOT EXISTS (SELECT 1 FROM glosses g WHERE g.entry_id = e.id AND g.lang = 'fr' AND NOT g.machine)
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
    if (!redo && existing.get(r.id) === hash) continue;
    candidates.push({
      id: r.id,
      headword: r.headword ?? r.reading,
      reading: r.reading,
      senses,
      hash,
    });
    if (limit !== undefined && candidates.length >= limit) break;
  }

  const examples = await shortestExamples(
    db,
    candidates.map((c) => c.id),
  );
  for (const c of candidates) c.example = examples.get(c.id);
  return candidates;
}

/** One example per entry: checked ones first, then the shortest with an English translation. */
async function shortestExamples(db: Db, entryIds: number[]) {
  const result = new Map<number, { ja: string; en: string }>();
  for (const ids of chunks(entryIds)) {
    const rows = await db.execute<{ entry_id: number; ja: string; en: string }>(sql`
      SELECT DISTINCT ON (es.entry_id) es.entry_id, s.ja, s.en
      FROM entry_sentences es JOIN sentences s ON s.id = es.sentence_id
      WHERE es.entry_id IN (${sql.join(
        ids.map((id) => sql`${id}`),
        sql`, `,
      )}) AND s.en IS NOT NULL
      ORDER BY es.entry_id, es.verified DESC, length(s.ja), s.id`);
    for (const r of rows) result.set(r.entry_id, { ja: r.ja, en: r.en });
  }
  return result;
}

/** JMdict part-of-speech tags, as words a model understands. */
function partOfSpeech(tags: string[]): string | undefined {
  const tag = tags.find((t) => t !== "vt" && t !== "vi") ?? tags[0];
  if (!tag) return undefined;
  if (tag.startsWith("v")) return "verb";
  if (tag.startsWith("adj")) return "adjective";
  if (tag.startsWith("adv")) return "adverb";
  if (tag.startsWith("n")) return "noun";
  const names: Record<string, string> = {
    exp: "expression",
    int: "interjection",
    pn: "pronoun",
    prt: "particle",
    conj: "conjunction",
    ctr: "counter",
    suf: "suffix",
    pref: "prefix",
    num: "numeral",
  };
  return names[tag];
}

/** JMdict usage tags worth telling the model about. */
const USAGE: Record<string, string> = {
  abbr: "abbreviation",
  col: "colloquial",
  sl: "slang",
  vulg: "vulgar",
  fam: "familiar",
  chn: "children's language",
  hon: "honorific",
  hum: "humble",
  pol: "polite",
  arch: "archaic",
  dated: "dated",
  derog: "derogatory",
  joc: "jocular",
  id: "idiom",
  "on-mim": "onomatopoeia",
};

/** A sense as sent to the model: glosses, plus part of speech and usage notes when known. */
function senseInput(s: EnglishSense) {
  const notes = [...s.misc.flatMap((t) => USAGE[t] ?? []), ...(s.info ? [s.info] : [])];
  return {
    pos: partOfSpeech(s.partsOfSpeech),
    glosses: s.glosses,
    ...(notes.length > 0 ? { notes: notes.join("; ") } : {}),
  };
}

export const SYSTEM = `You translate entries of a Japanese–English dictionary into French, for a Japanese–French dictionary.

Each entry gives the Japanese word (written form and reading) and its English senses: each sense has its English glosses, its part of speech, and sometimes usage notes. Some entries also come with an example sentence in Japanese and English, showing the word in use.

For every sense, write the French glosses a good bilingual dictionary would give:
- Translate the meaning of the Japanese word, using the English glosses, the notes, the example and the Japanese word itself to pick the right French sense (the English is only a guide; "bank" for 土手 is « berge », not « banque »).
- Keep glosses short, as dictionary equivalents, not sentences: no article before nouns, the infinitive for verbs, the masculine singular for adjectives.
- Write everything in correct French: no English words left (translate "esp." as « surtout », "e.g." as « p. ex. »), with correct genders and agreement.
- Match the register: an interjection, polite or slang gloss gets a French one of the same kind (おっす as a casual greeting is « salut ! »).
- Translate parenthetical notes too, keeping them in parentheses. Do not translate the notes or the example themselves: they are only there to help.
- Keep names that have no French equivalent as they are, and do not repeat the same gloss twice in a sense.
- Return exactly one list of French glosses per English sense, in the same order, and every entry id you were given.

Example input:
[{"id":1,"word":"土手 (どて)","senses":[{"pos":"noun","glosses":["bank","embankment","dike"]}]},{"id":2,"word":"引き下げる (ひきさげる)","senses":[{"pos":"verb","glosses":["to pull down","to lower"]},{"pos":"verb","glosses":["to reduce","to cut"]}],"example":{"ja":"値段を引き下げた。","en":"They lowered the price."}}]

Example answer:
{"entries":[{"id":1,"senses":[["berge","talus","digue"]]},{"id":2,"senses":[["abaisser","baisser"],["réduire","diminuer"]]}]}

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
/** An entry as the model sees it: word, senses with part of speech and notes, example. */
export function entryInput(e: Candidate) {
  return {
    id: e.id,
    word: e.headword === e.reading ? e.reading : `${e.headword} (${e.reading})`,
    senses: e.senses.map(senseInput),
    ...(e.example ? { example: e.example } : {}),
  };
}

/** What a translation run produces: the language of the glosses and the instructions. */
export interface Target {
  lang: "en" | "fr";
  system: string;
}

export const FRENCH: Target = { lang: "fr", system: SYSTEM };

export function chatRequest(model: string, entries: Candidate[], system = SYSTEM) {
  const input = entries.map(entryInput);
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
      { role: "system", content: system },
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

export async function save(
  db: Db,
  model: string,
  translations: Translation[],
  lang: "en" | "fr" = "fr",
) {
  for (const rows of chunks(translations)) {
    await db
      .insert(schema.entryTranslations)
      .values(rows.map((t) => ({ ...t, lang, model })))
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

async function ask(baseUrl: string, model: string, group: Candidate[], system: string) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(chatRequest(model, group, system)),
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
    target = FRENCH,
  }: { model: string; baseUrl: string; log?: (s: string) => void; target?: Target },
) {
  let saved = 0;
  let rejected = 0;
  const started = Date.now();
  for (let i = 0; i < entries.length; i += ENTRIES_PER_REQUEST) {
    const group = entries.slice(i, i + ENTRIES_PER_REQUEST);
    const result = await ask(baseUrl, model, group, target.system);
    const translations = [...result.translations];
    for (const id of result.rejected) {
      const retry = await ask(
        baseUrl,
        model,
        group.filter((e) => e.id === id),
        target.system,
      );
      translations.push(...retry.translations);
      rejected += retry.rejected.length;
    }
    await save(db, model, translations, target.lang);
    saved += translations.length;

    const done = i + group.length;
    const perEntry = (Date.now() - started) / done;
    const left = Math.round((perEntry * (entries.length - done)) / 60_000);
    log(`${done}/${entries.length} (${saved} saved, ${rejected} rejected), ~${left} min left`);
  }
  return { saved, rejected };
}
