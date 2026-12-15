import {
  deinflect,
  type FilterName,
  filterConditions,
  hasKanji,
  isOneTypoAway,
  katakanaToHiragana,
  looseKana,
  matchesFilters,
  matchesPartOfSpeech,
  type NormalizedQuery,
  normalizeQuery,
  parseFilters,
  type Reason,
  TYPO_MIN_LENGTH,
} from "@kakehashi/core";
import { and, asc, type Column, eq, inArray, like, or, type SQL, sql } from "drizzle-orm";
import { union } from "drizzle-orm/pg-core";
import type { Db } from "./index";
import { entries, entryFrequencies, entryKanji, entryReadings, glosses, senses } from "./schema";

export type GlossLang = "en" | "fr";

export type Match =
  | { kind: "exact" }
  | { kind: "deinflected"; form: string; reasons: Reason[] }
  /** Spelled differently from the query (konichiwa → こんにちは); `reading` is the right one. */
  | { kind: "fuzzy"; reading: string }
  /** `exact`: a gloss is the query itself, ignoring a trailing parenthetical note. */
  | { kind: "gloss"; exact: boolean }
  | { kind: "prefix" }
  /** Listed by a part-of-speech filter alone ("#exp"): no word was matched. */
  | { kind: "filter" };

export interface SearchResult {
  id: number;
  kanji: string[];
  readings: string[];
  /** Senses in the requested language, or English when the entry has none. */
  /** `machineModel`: the model that machine-translated the sense from English, or null. */
  senses: {
    partsOfSpeech: string[];
    glosses: string[];
    machineModel: string | null;
    info: string | null;
  }[];
  glossLang: GlossLang;
  /** Commonness from JMdict priority tags; lower is more common (see rankFromPriorities). */
  rank: number;
  /** JLPT level (1 = N1 … 5 = N5) from OpenJLPT; null when none. */
  jlpt: number | null;
  /** Best rank in any frequency corpus (1 is the most common); null when none. */
  frequency: number | null;
  match: Match;
}

/**
 * Lower is better. An exact gloss match comes first: a Latin query that is a word in the
 * user's language ("chien") is more likely meant as that word than as romaji (ちえん).
 * Fuzzy matches only exist when nothing ranks better (see searchEntries).
 */
function priority(match: Match): number {
  switch (match.kind) {
    case "gloss":
      return match.exact ? 0 : 4;
    case "exact":
      return 1;
    case "deinflected":
      return 2;
    case "fuzzy":
      return 3;
    case "prefix":
      return 5;
    case "filter":
      return 0;
  }
}
const isStrong = (match: Match) => priority(match) < priority({ kind: "fuzzy", reading: "" });

/**
 * Among fuzzy matches, a reading whose length differs more from the query pays a larger
 * penalty on top of its commonness: dozo → どうぞ (one character off) before 銅像 どうぞう.
 */
const FUZZY_PENALTY = 40;
const fuzzyRank = (rank: number, distance: number | undefined) =>
  distance === undefined ? rank : rank + FUZZY_PENALTY * distance;

/**
 * The order of the results: `sort` first, then `relevance` among ties. JLPT levels run 1 (N1)
 * to 5 (N5); entries without a level go last. A NaN difference (two missing frequencies) counts
 * as a tie.
 */
function sortComparator(
  sort: SearchSort,
  {
    relevance,
    frequencyOf,
    levelOf,
  }: {
    relevance: (a: number, b: number) => number;
    frequencyOf: (id: number) => number;
    levelOf: (id: number) => number | null;
  },
): (a: number, b: number) => number {
  const byLevel = (direction: 1 | -1) => (a: number, b: number) => {
    const la = levelOf(a);
    const lb = levelOf(b);
    if (la === null || lb === null) return (la === null ? 1 : 0) - (lb === null ? 1 : 0);
    return direction * (la - lb);
  };
  switch (sort) {
    case "relevance":
      return relevance;
    case "frequency":
      return (a, b) => frequencyOf(a) - frequencyOf(b) || relevance(a, b);
    // N5 first is the highest level number first, so the difference is taken the other way.
    case "jlpt-n5-first":
      return (a, b) => byLevel(-1)(a, b) || relevance(a, b);
    case "jlpt-n1-first":
      return (a, b) => byLevel(1)(a, b) || relevance(a, b);
  }
}

/**
 * How the results are ordered. "relevance" is the default: match kind, then frequency, then
 * commonness. The other two order by that corpus frequency, or by JLPT level (entries without
 * a level last), and keep the relevance order among ties.
 */
export type SearchSort = "relevance" | "frequency" | "jlpt-n5-first" | "jlpt-n1-first";
export const SEARCH_SORTS: readonly SearchSort[] = [
  "relevance",
  "frequency",
  "jlpt-n5-first",
  "jlpt-n1-first",
];

/** The sort named in a URL, or relevance when it names none (or an unknown one). */
export function parseSearchSort(value: unknown): SearchSort {
  return SEARCH_SORTS.find((s) => s === value) ?? "relevance";
}

export async function searchEntries(
  db: Db,
  input: string,
  {
    lang = "en",
    limit = 30,
    sort = "relevance",
  }: { lang?: GlossLang; limit?: number; sort?: SearchSort } = {},
): Promise<{ query: NormalizedQuery; results: SearchResult[] }> {
  const parsed = parseFilters(input);
  const query = normalizeQuery(parsed.text);
  const filters = parsed.filters;
  // A part-of-speech filter alone ("#exp") lists those entries, the most frequent first.
  if (!parsed.text) {
    return filters.length > 0
      ? { query, results: await listByFilters(db, filters, lang, sort) }
      : { query, results: [] };
  }
  const matches = new Map<number, Match>();
  const fuzzyDistance = new Map<number, number>();
  const keep = (id: number, match: Match) => {
    const current = matches.get(id);
    if (!current || priority(match) < priority(current)) matches.set(id, match);
  };

  if (query.japanese.length > 0) {
    for (const [id, match] of await findJapanese(db, query.japanese, filters)) keep(id, match);
  }
  if (query.gloss) {
    // Glosses in the requested language; English when that finds nothing (oolong → 烏龍).
    let hits = await findByGloss(db, query.gloss, lang, limit, filters);
    if (hits.length === 0 && lang !== "en")
      hits = await findByGloss(db, query.gloss, "en", limit, filters);
    for (const { id, exact } of hits) keep(id, { kind: "gloss", exact });
  }
  // Spelling mistakes are only considered when nothing matches as typed.
  const kanaForms = query.japanese.filter((f) => !hasKanji(f));
  if (kanaForms.length > 0 && ![...matches.values()].some(isStrong)) {
    for (const [id, { reading, distance }] of await findFuzzy(db, kanaForms, filters)) {
      keep(id, { kind: "fuzzy", reading });
      fuzzyDistance.set(id, distance);
    }
  }
  if (query.japanese.length > 0 && matches.size < limit) {
    for (const id of await findByPrefix(db, query.japanese, limit, filters))
      keep(id, { kind: "prefix" });
  }
  if (matches.size === 0) return { query, results: [] };

  const ids = [...matches.keys()];
  const entryRows = await db
    .select({ id: entries.id, rank: entries.rank, jlpt: entries.jlpt })
    .from(entries)
    .where(inArray(entries.id, ids));
  const ranks = new Map(entryRows.map((r) => [r.id, r.rank]));
  const levels = new Map(entryRows.map((r) => [r.id, r.jlpt]));
  // Best frequency rank in any corpus (entries without one are missing from the map).
  const frequencies = new Map(
    (
      await db
        .select({ id: entryFrequencies.entryId, rank: sql<number>`min(${entryFrequencies.rank})` })
        .from(entryFrequencies)
        .where(inArray(entryFrequencies.entryId, ids))
        .groupBy(entryFrequencies.entryId)
    ).map((r) => [r.id, Number(r.rank)]),
  );
  const frequencyOf = (id: number) => frequencies.get(id) ?? Number.POSITIVE_INFINITY;
  // Gloss results were inserted in relevance order; keep it. Otherwise the match comes first,
  // then the most frequent word (commonness in the corpora), then JMdict's rank.
  const order = new Map(ids.map((id, i) => [id, i]));
  const relevance = (a: number, b: number) => {
    const ma = matches.get(a) as Match;
    const mb = matches.get(b) as Match;
    return (
      priority(ma) - priority(mb) ||
      (ma.kind === "gloss" ? (order.get(a) ?? 0) - (order.get(b) ?? 0) : 0) ||
      frequencyOf(a) - frequencyOf(b) ||
      fuzzyRank(ranks.get(a) ?? 1000, fuzzyDistance.get(a)) -
        fuzzyRank(ranks.get(b) ?? 1000, fuzzyDistance.get(b))
    );
  };
  const sorted = ids
    .sort(sortComparator(sort, { relevance, frequencyOf, levelOf: (id) => levels.get(id) ?? null }))
    .slice(0, limit);

  const details = await loadEntries(db, sorted, lang);
  return {
    query,
    results: sorted.flatMap((id) => {
      const d = details.get(id);
      return d ? [{ ...d, rank: ranks.get(id) ?? 1000, match: matches.get(id) as Match }] : [];
    }),
  };
}

/**
 * SQL that is true when the entry (`entryId`) has a sense for every filter, see parseFilters.
 * Filtering in the query itself, not after it, keeps the result limits exact.
 */
function hasFilters(entryId: SQL | Column, filters: FilterName[]): SQL {
  if (filters.length === 0) return sql`TRUE`;
  return sql`(${sql.join(
    filters.flatMap((name) =>
      filterConditions(name).map((condition) => {
        if (condition.field === "rank") {
          // Aliased: the outer query may already be on `entries`, which would shadow it.
          return sql`(SELECT er.rank FROM ${entries} er WHERE er.id = ${entryId}) <= ${condition.max}`;
        }
        if (condition.field === "jlpt") {
          return sql`(SELECT er.jlpt FROM ${entries} er WHERE er.id = ${entryId}) = ${condition.level}`;
        }
        // The column is one of two fixed names, never user input.
        const column = sql.raw(condition.field === "misc" ? "misc" : "parts_of_speech");
        return sql`EXISTS (SELECT 1 FROM ${senses} fs, unnest(fs.${column}) AS fp
          WHERE fs.entry_id = ${entryId} AND fp ~ ${condition.tag})`;
      }),
    ),
    sql` AND `,
  )})`;
}

/** How many entries a part-of-speech filter alone lists. */
const FILTER_LIST_LIMIT = 200;

/**
 * Entries that have a sense for every filter, the most frequent in any corpus first (entries
 * without a frequency last), then by JMdict's commonness.
 */
async function listByFilters(
  db: Db,
  filters: FilterName[],
  lang: GlossLang,
  sort: SearchSort,
): Promise<SearchResult[]> {
  // Relevance has no meaning without a search text: it lists by frequency, like "frequency".
  const order =
    sort === "jlpt-n5-first"
      ? sql`e.jlpt DESC NULLS LAST`
      : sort === "jlpt-n1-first"
        ? sql`e.jlpt ASC NULLS LAST`
        : sql`(SELECT min(f.rank) FROM ${entryFrequencies} f WHERE f.entry_id = e.id) ASC NULLS LAST`;
  const rows = await db.execute<{ id: number; rank: number }>(sql`
    SELECT e.id, e.rank FROM ${entries} e
    WHERE ${hasFilters(sql.raw("e.id"), filters)}
    ORDER BY ${order}, e.rank, e.id
    LIMIT ${FILTER_LIST_LIMIT}`);
  const ids = rows.map((r) => r.id);
  const details = await loadEntries(db, ids, lang);
  return rows.flatMap((row) => {
    const d = details.get(row.id);
    return d ? [{ ...d, rank: row.rank, match: { kind: "filter" as const } }] : [];
  });
}

/** Exact and deinflected matches on kanji forms and readings. */
async function findJapanese(
  db: Db,
  forms: string[],
  filters: FilterName[],
): Promise<Map<number, Match>> {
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

  const ids = hits.map((h) => h.entryId);
  const pos = await partsOfSpeech(db, ids);
  const misc = await miscTags(db, ids);
  const entryRows = await db
    .select({ id: entries.id, rank: entries.rank, jlpt: entries.jlpt })
    .from(entries)
    .where(inArray(entries.id, ids));
  const ranks = new Map(entryRows.map((r) => [r.id, r.rank]));
  const levels = new Map(entryRows.map((r) => [r.id, r.jlpt]));
  const result = new Map<number, Match>();
  for (const hit of hits) {
    for (const c of candidates) {
      if (c.term !== hit.text && katakanaToHiragana(c.term) !== hit.text) continue;
      if (!matchesPartOfSpeech(c.types, pos.get(hit.entryId) ?? [])) continue;
      if (
        !matchesFilters(
          filters,
          pos.get(hit.entryId) ?? [],
          misc.get(hit.entryId) ?? [],
          ranks.get(hit.entryId),
          levels.get(hit.entryId) ?? null,
        )
      )
        continue;
      const match: Match =
        c.reasons.length === 0
          ? { kind: "exact" }
          : { kind: "deinflected", form: c.term, reasons: c.reasons };
      const current = result.get(hit.entryId);
      if (
        !current ||
        priority(match) < priority(current) ||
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

/** How many trigram candidates are checked for a spelling mistake. */
const TYPO_CANDIDATES = 1000;

/**
 * Entries whose reading matches the query's forgiving spelling key (see looseKana), with
 * how many characters longer or shorter that reading is than the query.
 */
async function findFuzzy(
  db: Db,
  forms: string[],
  filters: FilterName[],
): Promise<Map<number, { reading: string; distance: number }>> {
  const kana = forms.map((f) => katakanaToHiragana(f));
  const keys = [...new Set(kana.map(looseKana))].filter(Boolean);
  if (keys.length === 0) return new Map();
  const rows = await db
    .select({
      entryId: entryReadings.entryId,
      text: entryReadings.text,
      hiragana: entryReadings.hiragana,
      loose: entryReadings.loose,
    })
    .from(entryReadings)
    .where(and(inArray(entryReadings.loose, keys), hasFilters(entryReadings.entryId, filters)))
    .orderBy(asc(entryReadings.position));
  const found = new Map<number, { reading: string; distance: number }>();
  for (const r of rows) {
    const lengths = kana.filter((k) => looseKana(k) === r.loose).map((k) => [...k].length);
    const distance = Math.min(...lengths.map((n) => Math.abs([...r.hiragana].length - n)));
    const current = found.get(r.entryId);
    if (!current || distance < current.distance)
      found.set(r.entryId, { reading: r.text, distance });
  }
  if (found.size === 0) {
    // Nothing matches the spelling as a whole: accept a reading one mistake away ("まなけもの").
    // Candidates come from the trigram index on readings; the exact check runs in JavaScript.
    for (const form of new Set(kana.filter((k) => [...k].length >= TYPO_MIN_LENGTH))) {
      const length = [...form].length;
      // The trigram threshold is lowered for this transaction only: a single swapped syllable
      // shares few trigrams with the word. Length is limited first to keep the candidate set small.
      const near = await db.transaction(async (tx) => {
        await tx.execute(sql`SET LOCAL pg_trgm.similarity_threshold = 0.1`);
        return tx
          .select({
            entryId: entryReadings.entryId,
            text: entryReadings.text,
            hiragana: entryReadings.hiragana,
          })
          .from(entryReadings)
          .where(
            and(
              sql`${entryReadings.hiragana} % ${form}`,
              sql`char_length(${entryReadings.hiragana}) between ${length - 1} and ${length + 1}`,
              hasFilters(entryReadings.entryId, filters),
            ),
          )
          .orderBy(sql`similarity(${entryReadings.hiragana}, ${form}) desc`)
          .limit(TYPO_CANDIDATES);
      });
      for (const r of near) {
        if (!isOneTypoAway(form, r.hiragana)) continue;
        const distance = Math.abs([...r.hiragana].length - [...form].length);
        const current = found.get(r.entryId);
        if (!current || distance < current.distance)
          found.set(r.entryId, { reading: r.text, distance });
      }
    }
  }
  return found;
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

/** Misc tags of an entry's senses (such as "yoji"), keyed by entry. */
async function miscTags(db: Db, ids: number[]): Promise<Map<number, string[]>> {
  const rows = await db
    .select({ entryId: senses.entryId, misc: senses.misc })
    .from(senses)
    .where(inArray(senses.entryId, [...new Set(ids)]));
  const map = new Map<number, string[]>();
  for (const r of rows) map.set(r.entryId, [...(map.get(r.entryId) ?? []), ...r.misc]);
  return map;
}

async function findByPrefix(
  db: Db,
  forms: string[],
  limit: number,
  filters: FilterName[],
): Promise<number[]> {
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
    .where(and(inArray(entries.id, matching), hasFilters(entries.id, filters)))
    .orderBy(asc(entries.rank), asc(entries.id))
    .limit(limit);
  return rows.map((r) => r.id);
}

/**
 * Full-text search on glosses of one language. Ordering, best first:
 * 1. the gloss is the query, ignoring a trailing note ("cat (esp. the domestic cat)"),
 *    in the entry's first sense for this language; then the same in a later sense;
 * 2. any other gloss containing the words, first sense then later senses;
 * ties broken by commonness, so 猫 beats a rare entry glossed just "cat".
 */
async function findByGloss(
  db: Db,
  text: string,
  lang: GlossLang,
  limit: number,
  filters: FilterName[],
): Promise<{ id: number; exact: boolean }[]> {
  // Must match the full-text index expressions in schema.ts. Accents are ignored on both sides.
  const config = lang === "fr" ? sql.raw("'french'") : sql.raw("'english'");
  const rows = await db.execute<{ entry_id: number; exact: boolean }>(sql`
    WITH hits AS (
      SELECT g.entry_id, s.position AS sense_position,
        CASE WHEN kakehashi_unaccent(lower(regexp_replace(g.text, '\\s*\\(.*\\)$', ''))) = kakehashi_unaccent(${text})
          THEN 0 ELSE 1 END
          AS inexact
      FROM ${glosses} g JOIN ${senses} s ON s.id = g.sense_id
      WHERE g.lang = ${lang}
        AND to_tsvector(${config}, kakehashi_unaccent(g.text))
          @@ plainto_tsquery(${config}, kakehashi_unaccent(${text}))
    ),
    first_sense AS (
      SELECT s.entry_id, min(s.position) AS position
      FROM ${senses} s JOIN ${glosses} g ON g.sense_id = s.id
      WHERE g.lang = ${lang} AND s.entry_id IN (SELECT entry_id FROM hits)
      GROUP BY s.entry_id
    )
    SELECT h.entry_id, min(h.inexact) = 0 AS exact
    FROM hits h
      JOIN first_sense f ON f.entry_id = h.entry_id
      JOIN ${entries} e ON e.id = h.entry_id
    WHERE ${hasFilters(sql.raw("h.entry_id"), filters)}
    GROUP BY h.entry_id, e.rank
    ORDER BY min(h.inexact * 2 + (h.sense_position > f.position)::int),
      coalesce((SELECT min(ef.rank) FROM ${entryFrequencies} ef WHERE ef.entry_id = h.entry_id), 1000000000),
      e.rank,
      h.entry_id
    LIMIT ${limit}`);
  return rows.map((r) => ({ id: r.entry_id, exact: r.exact }));
}

async function loadEntries(
  db: Db,
  ids: number[],
  lang: GlossLang,
): Promise<Map<number, Omit<SearchResult, "match" | "rank">>> {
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
    // Senses without any gloss (a Japanese definition only) are kept, with their note.
    db
      .select({
        entryId: senses.entryId,
        senseId: senses.id,
        lang: glosses.lang,
        text: glosses.text,
        machineModel: glosses.machineModel,
        pos: senses.partsOfSpeech,
        info: senses.info,
      })
      .from(senses)
      .leftJoin(glosses, and(eq(glosses.senseId, senses.id), inArray(glosses.lang, [lang, "en"])))
      .where(inArray(senses.entryId, ids))
      .orderBy(asc(senses.position), asc(glosses.position)),
  ]);

  const [levelRows, frequencyRows] = await Promise.all([
    db.select({ id: entries.id, jlpt: entries.jlpt }).from(entries).where(inArray(entries.id, ids)),
    db
      .select({ id: entryFrequencies.entryId, rank: sql<number>`min(${entryFrequencies.rank})` })
      .from(entryFrequencies)
      .where(inArray(entryFrequencies.entryId, ids))
      .groupBy(entryFrequencies.entryId),
  ]);
  const levels = new Map(levelRows.map((r) => [r.id, r.jlpt]));
  const bestFrequency = new Map(frequencyRows.map((r) => [r.id, Number(r.rank)]));
  const result = new Map<number, Omit<SearchResult, "match" | "rank">>();
  for (const id of ids) {
    const own = glossRows.filter((g) => g.entryId === id);
    const glossLang: GlossLang = own.some((g) => g.lang === lang) ? lang : "en";
    const bySense = new Map<number, SearchResult["senses"][number] & { glossed: boolean }>();
    for (const g of own) {
      const sense = bySense.get(g.senseId) ?? {
        partsOfSpeech: g.pos,
        glosses: [] as string[],
        machineModel: null as string | null,
        info: g.info,
        glossed: false,
      };
      if (g.lang !== null) {
        sense.glossed = true;
        if (g.lang === glossLang && g.text !== null) {
          sense.glosses.push(g.text);
          sense.machineModel ??= g.machineModel;
        }
      }
      bySense.set(g.senseId, sense);
    }
    result.set(id, {
      jlpt: levels.get(id) ?? null,
      frequency: bestFrequency.get(id) ?? null,
      id,
      kanji: kanjiRows.filter((k) => k.entryId === id).map((k) => k.text),
      readings: readingRows.filter((r) => r.entryId === id).map((r) => r.text),
      // A sense glossed only in the other language is left out of this list.
      senses: keepGlossedSenses([...bySense.values()]).map(
        ({ glossed: _glossed, ...sense }) => sense,
      ),
      glossLang,
    });
  }
  return result;
}

/**
 * Drops senses glossed only in the other language. A sense with only a Japanese note is kept
 * only when no sense of the entry has glosses.
 */
function keepGlossedSenses<T extends { glosses: string[]; glossed: boolean }>(list: T[]): T[] {
  const anyGlossed = list.some((sense) => sense.glosses.length > 0);
  return list.filter((sense) => (sense.glossed ? sense.glosses.length > 0 : !anyGlossed));
}
