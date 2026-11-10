import {
  deinflect,
  katakanaToHiragana,
  matchesPartOfSpeech,
  type NormalizedQuery,
  normalizeQuery,
  type Reason,
} from "@kakehashi/core";
import { and, asc, inArray, like, or, sql } from "drizzle-orm";
import { union } from "drizzle-orm/pg-core";
import type { Db } from "./index";
import { entries, entryKanji, entryReadings, glosses, senses } from "./schema";

export type GlossLang = "en" | "fr";

export type Match =
  | { kind: "exact" }
  | { kind: "deinflected"; form: string; reasons: Reason[] }
  | { kind: "gloss" }
  | { kind: "prefix" };

export interface SearchResult {
  id: number;
  kanji: string[];
  readings: string[];
  /** Senses in the requested language, or English when the entry has none. */
  senses: { partsOfSpeech: string[]; glosses: string[] }[];
  glossLang: GlossLang;
  match: Match;
}

const KIND_ORDER: Record<Match["kind"], number> = { exact: 0, deinflected: 1, gloss: 2, prefix: 3 };

export async function searchEntries(
  db: Db,
  input: string,
  { lang = "en", limit = 30 }: { lang?: GlossLang; limit?: number } = {},
): Promise<{ query: NormalizedQuery; results: SearchResult[] }> {
  const query = normalizeQuery(input);
  const matches = new Map<number, Match>();
  const keep = (id: number, match: Match) => {
    const current = matches.get(id);
    if (!current || KIND_ORDER[match.kind] < KIND_ORDER[current.kind]) matches.set(id, match);
  };

  if (query.japanese.length > 0) {
    for (const [id, match] of await findJapanese(db, query.japanese)) keep(id, match);
  }
  if (query.gloss) {
    for (const id of await findByGloss(db, query.gloss, lang, limit)) keep(id, { kind: "gloss" });
  }
  if (query.japanese.length > 0 && matches.size < limit) {
    for (const id of await findByPrefix(db, query.japanese, limit)) keep(id, { kind: "prefix" });
  }
  if (matches.size === 0) return { query, results: [] };

  const ids = [...matches.keys()];
  const ranks = new Map(
    (
      await db
        .select({ id: entries.id, rank: entries.rank })
        .from(entries)
        .where(inArray(entries.id, ids))
    ).map((r) => [r.id, r.rank]),
  );
  // Map preserves insertion order, which already reflects relevance within a match kind
  // for gloss results; break remaining ties by commonness.
  const order = new Map(ids.map((id, i) => [id, i]));
  const sorted = ids
    .sort((a, b) => {
      const ma = matches.get(a) as Match;
      const mb = matches.get(b) as Match;
      return (
        KIND_ORDER[ma.kind] - KIND_ORDER[mb.kind] ||
        (ma.kind === "gloss" ? (order.get(a) ?? 0) - (order.get(b) ?? 0) : 0) ||
        (ranks.get(a) ?? 1000) - (ranks.get(b) ?? 1000)
      );
    })
    .slice(0, limit);

  const details = await loadEntries(db, sorted, lang);
  return {
    query,
    results: sorted.flatMap((id) => {
      const d = details.get(id);
      return d ? [{ ...d, match: matches.get(id) as Match }] : [];
    }),
  };
}

/** Exact and deinflected matches on kanji forms and readings. */
async function findJapanese(db: Db, forms: string[]): Promise<Map<number, Match>> {
  const candidates = forms.flatMap((f) => deinflect(f));
  const terms = [...new Set(candidates.map((c) => c.term))];
  const kana = [...new Set(terms.map((t) => katakanaToHiragana(t)))];

  const [kanjiHits, readingHits] = await Promise.all([
    db
      .select({ entryId: entryKanji.entryId, text: entryKanji.text })
      .from(entryKanji)
      .where(inArray(entryKanji.text, terms)),
    db
      .select({ entryId: entryReadings.entryId, text: entryReadings.hiragana })
      .from(entryReadings)
      .where(inArray(entryReadings.hiragana, kana)),
  ]);
  const hits = [...kanjiHits, ...readingHits];
  if (hits.length === 0) return new Map();

  const pos = await partsOfSpeech(
    db,
    hits.map((h) => h.entryId),
  );
  const result = new Map<number, Match>();
  for (const hit of hits) {
    for (const c of candidates) {
      if (c.term !== hit.text && katakanaToHiragana(c.term) !== hit.text) continue;
      if (!matchesPartOfSpeech(c.types, pos.get(hit.entryId) ?? [])) continue;
      const match: Match =
        c.reasons.length === 0
          ? { kind: "exact" }
          : { kind: "deinflected", form: c.term, reasons: c.reasons };
      const current = result.get(hit.entryId);
      if (
        !current ||
        KIND_ORDER[match.kind] < KIND_ORDER[current.kind] ||
        (match.kind === "deinflected" &&
          current.kind === "deinflected" &&
          match.reasons.length < current.reasons.length)
      ) {
        result.set(hit.entryId, match);
      }
    }
  }
  return result;
}

async function partsOfSpeech(db: Db, ids: number[]): Promise<Map<number, string[]>> {
  const rows = await db
    .select({ entryId: senses.entryId, pos: senses.partsOfSpeech })
    .from(senses)
    .where(inArray(senses.entryId, [...new Set(ids)]));
  const map = new Map<number, string[]>();
  for (const r of rows) map.set(r.entryId, [...(map.get(r.entryId) ?? []), ...r.pos]);
  return map;
}

async function findByPrefix(db: Db, forms: string[], limit: number): Promise<number[]> {
  const pattern = (s: string) => `${s.replace(/[\\%_]/g, "\\$&")}%`;
  const kana = forms.map((f) => katakanaToHiragana(f));
  const matching = union(
    db
      .select({ id: entryKanji.entryId })
      .from(entryKanji)
      .where(or(...forms.map((f) => like(entryKanji.text, pattern(f))))),
    db
      .select({ id: entryReadings.entryId })
      .from(entryReadings)
      .where(or(...kana.map((k) => like(entryReadings.hiragana, pattern(k))))),
  );
  const rows = await db
    .select({ id: entries.id })
    .from(entries)
    .where(inArray(entries.id, matching))
    .orderBy(asc(entries.rank), asc(entries.id))
    .limit(limit);
  return rows.map((r) => r.id);
}

/**
 * Full-text search on glosses of one language. Ranks a gloss that is exactly the query
 * ("chat") above one that is the query plus a parenthetical note ("cat (esp. …)"), above
 * any other gloss containing the words.
 */
async function findByGloss(
  db: Db,
  text: string,
  lang: GlossLang,
  limit: number,
): Promise<number[]> {
  // Must match the partial index expressions in schema.ts.
  const config = lang === "fr" ? sql.raw("'french'") : sql.raw("'english'");
  const rows = await db.execute<{ entry_id: number }>(sql`
    SELECT g.entry_id
    FROM ${glosses} g JOIN ${entries} e ON e.id = g.entry_id
    WHERE g.lang = ${lang}
      AND to_tsvector(${config}, g.text) @@ plainto_tsquery(${config}, ${text})
    GROUP BY g.entry_id, e.rank
    ORDER BY min(CASE
        WHEN lower(g.text) = ${text} THEN 0
        WHEN lower(regexp_replace(g.text, '\\s*\\(.*\\)$', '')) = ${text} THEN 1
        ELSE 2 END), e.rank, g.entry_id
    LIMIT ${limit}`);
  return rows.map((r) => r.entry_id);
}

async function loadEntries(
  db: Db,
  ids: number[],
  lang: GlossLang,
): Promise<Map<number, Omit<SearchResult, "match">>> {
  const [kanjiRows, readingRows, glossRows] = await Promise.all([
    db
      .select()
      .from(entryKanji)
      .where(inArray(entryKanji.entryId, ids))
      .orderBy(asc(entryKanji.position)),
    db
      .select()
      .from(entryReadings)
      .where(inArray(entryReadings.entryId, ids))
      .orderBy(asc(entryReadings.position)),
    db
      .select({
        entryId: glosses.entryId,
        senseId: glosses.senseId,
        lang: glosses.lang,
        text: glosses.text,
        pos: senses.partsOfSpeech,
      })
      .from(glosses)
      .innerJoin(senses, sql`${senses.id} = ${glosses.senseId}`)
      .where(and(inArray(glosses.entryId, ids), inArray(glosses.lang, [lang, "en"])))
      .orderBy(asc(senses.position), asc(glosses.position)),
  ]);

  const result = new Map<number, Omit<SearchResult, "match">>();
  for (const id of ids) {
    const own = glossRows.filter((g) => g.entryId === id);
    const glossLang: GlossLang = own.some((g) => g.lang === lang) ? lang : "en";
    const bySense = new Map<number, { partsOfSpeech: string[]; glosses: string[] }>();
    for (const g of own) {
      if (g.lang !== glossLang) continue;
      const sense = bySense.get(g.senseId) ?? { partsOfSpeech: g.pos, glosses: [] };
      sense.glosses.push(g.text);
      bySense.set(g.senseId, sense);
    }
    result.set(id, {
      id,
      kanji: kanjiRows.filter((k) => k.entryId === id).map((k) => k.text),
      readings: readingRows.filter((r) => r.entryId === id).map((r) => r.text),
      senses: [...bySense.values()],
      glossLang,
    });
  }
  return result;
}
