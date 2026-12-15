import { deinflect, matchesPartOfSpeech, type Reason } from "./deinflect";
import { matchesFilters, parseFilters } from "./filters";
import { katakanaToHiragana, looseKana } from "./kana";
import { normalizeQuery } from "./query";
import { hasKanji } from "./script";
import type { Lang, StaticEntry } from "./static-data";

/**
 * In-memory dictionary search for the static web app. It follows the database search in
 * @kakehashi/db (exact and deinflected forms, gloss search, spelling mistakes, prefixes), with
 * one difference: gloss search matches lightly stemmed words instead of Postgres' full-text
 * configuration, so a few rare word forms may rank differently.
 */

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
  senses: {
    partsOfSpeech: string[];
    glosses: string[];
    machineModel: string | null;
    info: string | null;
  }[];
  glossLang: Lang;
  /** Commonness; lower is more common. */
  rank: number;
  /** JLPT level (1 = N1 … 5 = N5); null when none. */
  jlpt: number | null;
  /** Best rank in any frequency corpus (1 is the most common); null when none. */
  frequency: number | null;
  match: Match;
}

export interface DictionaryIndex {
  entries: StaticEntry[];
  /** Entry index by JMdict id. */
  byId: Map<number, number>;
  partsOfSpeech: string[][];
  /** Misc tags of the senses (e.g. "yoji"), per entry. */
  misc: string[][];
  kanji: Map<string, number[]>;
  readings: Map<string, number[]>;
  loose: Map<string, LooseHit[]>;
  /** Entry indices whose glosses contain each stemmed word, per language. */
  glossWords: Record<Lang, Map<string, number[]>>;
  /** A readable spelling for each gloss stem, e.g. "mediterranean" for "mediterranean". */
  surfaceForm: Map<string, string>;
}

interface LooseHit {
  entry: number;
  position: number;
  text: string;
  hiragana: string;
  loose: string;
}

/**
 * Lower is better. An exact gloss match comes first: a Latin query that is a word in the
 * user's language ("chien") is more likely meant as that word than as romaji (ちえん).
 * Fuzzy matches only exist when nothing ranks better.
 */
/** Inflections removed to reach the dictionary form: fewer means a more likely reading. */
function reasonCount(match: Match): number {
  return match.kind === "deinflected" ? match.reasons.length : 0;
}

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

/** Among fuzzy matches, a reading whose length differs more from the query ranks lower. */
const FUZZY_PENALTY = 40;
const fuzzyRank = (rank: number, distance: number | undefined) =>
  distance === undefined ? rank : rank + FUZZY_PENALTY * distance;

/** Words ignored in glosses and queries, in both languages. */
const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "to",
  "in",
  "on",
  "at",
  "for",
  "and",
  "or",
  "is",
  "it",
  "be",
  "le",
  "la",
  "les",
  "un",
  "une",
  "des",
  "de",
  "du",
  "et",
  "en",
  "au",
  "aux",
]);

/** Lowercase, without accents: the form glosses and queries are compared in. */
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();

/** Query words of this length or more also match the words that start with them. */
const PREFIX_MIN = 3;
/** A gloss in the other language ranks after one in the requested language. */
const OTHER_LANG_PENALTY = 4;

const wordMatches = (gloss: string, query: string) =>
  query.length >= PREFIX_MIN ? gloss.startsWith(query) : gloss === query;

type Token = { stem: string; surface: string };

/**
 * The token of a word, or null for a stop word. Glosses repeat the same words over and over,
 * so each word is folded and stemmed once, and its token is shared (building the index is
 * the slow part of loading the static site).
 */
const tokenCache = new Map<string, Token | null>();
function tokenOf(surface: string): Token | null {
  let token = tokenCache.get(surface);
  if (token === undefined) {
    const folded = fold(surface);
    token = STOP_WORDS.has(folded) ? null : { stem: stem(folded), surface };
    tokenCache.set(surface, token);
  }
  return token;
}

/** Words of a gloss or query, without stop words, with their stem and readable form. */
export function glossTokens(text: string): Token[] {
  const tokens: Token[] = [];
  for (const surface of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) {
    const token = tokenOf(surface);
    if (token) tokens.push(token);
  }
  return tokens;
}

/** Stems of the words of a gloss or query (see glossTokens). */
export function glossWords(text: string): string[] {
  return glossTokens(text).map((t) => t.stem);
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

/** A gloss without its trailing parenthetical note, lowercased: "cat (esp. …)" → "cat". */
const normalizeGloss = (text: string) => fold(text.replace(/\s*\(.*\)$/, ""));

const pushTo = <K, V>(map: Map<K, V[]>, key: K, value: V) => {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
};

export function buildDictionaryIndex(entries: StaticEntry[]): DictionaryIndex {
  const index: DictionaryIndex = {
    entries,
    byId: new Map(),
    partsOfSpeech: [],
    misc: [],
    kanji: new Map(),
    readings: new Map(),
    loose: new Map(),
    glossWords: { en: new Map(), fr: new Map() },
    surfaceForm: new Map(),
  };
  entries.forEach((e, i) => {
    index.byId.set(e.id, i);
    // Few tags per entry: a short array with a duplicate check is cheaper than a Set each.
    const pos: string[] = [];
    const misc: string[] = [];
    for (const k of e.kanji) pushTo(index.kanji, k.text, i);
    e.readings.forEach((r, position) => {
      pushTo(index.readings, r.hiragana, i);
      pushTo(index.loose, r.loose, {
        entry: i,
        position,
        text: r.text,
        hiragana: r.hiragana,
        loose: r.loose,
      });
    });
    for (const lang of ["en", "fr"] as const) {
      for (const s of e.senses[lang]) {
        for (const p of s.partsOfSpeech) if (!pos.includes(p)) pos.push(p);
        for (const m of s.misc) if (!misc.includes(m)) misc.push(m);
        for (const g of s.glosses) {
          for (const { stem: word, surface } of glossTokens(g)) {
            if (!index.surfaceForm.has(word)) index.surfaceForm.set(word, surface);
            const list = index.glossWords[lang].get(word);
            if (!list) index.glossWords[lang].set(word, [i]);
            else if (list[list.length - 1] !== i) list.push(i);
          }
        }
      }
    }
    index.partsOfSpeech.push(pos);
    index.misc.push(misc);
  });
  return index;
}

/** How many entries a part-of-speech filter alone lists (the same as in @kakehashi/db). */
const FILTER_LIST_LIMIT = 200;

/** The best frequency rank of an entry in any corpus; Infinity when it has none. */
function bestFrequency(index: DictionaryIndex, entry: number): number {
  return Math.min(
    ...(index.entries[entry]?.frequencies ?? []).map((f) => f.rank),
    Number.POSITIVE_INFINITY,
  );
}

/** Entries matching a query (typed in romaji, kana, kanji, English or French), best first. */
export function searchDictionary(
  index: DictionaryIndex,
  input: string,
  { lang = "en", limit = 30 }: { lang?: Lang; limit?: number } = {},
): { query: ReturnType<typeof normalizeQuery>; results: SearchResult[] } {
  const parsed = parseFilters(input);
  const query = normalizeQuery(parsed.text);
  const accept = (entry: number) =>
    matchesFilters(
      parsed.filters,
      index.partsOfSpeech[entry] ?? [],
      index.misc[entry] ?? [],
      index.entries[entry]?.rank,
      index.entries[entry]?.jlpt ?? null,
    );
  // A part-of-speech filter alone ("#exp") lists those entries, the most frequent first.
  if (!parsed.text) {
    if (parsed.filters.length === 0) return { query, results: [] };
    const listed = index.entries.map((_, i) => i).filter(accept);
    const rankOf = (entry: number) => index.entries[entry]?.rank ?? 1000;
    listed.sort(
      (a, b) =>
        bestFrequency(index, a) - bestFrequency(index, b) ||
        rankOf(a) - rankOf(b) ||
        (index.entries[a]?.id ?? 0) - (index.entries[b]?.id ?? 0),
    );
    return {
      query,
      results: listed.slice(0, FILTER_LIST_LIMIT).map((entry) => {
        const e = index.entries[entry] as StaticEntry;
        return { ...toResult(e, lang), rank: e.rank, match: { kind: "filter" as const } };
      }),
    };
  }
  const matches = new Map<number, Match>();
  const fuzzyDistance = new Map<number, number>();
  const keep = (entry: number, match: Match) => {
    if (!accept(entry)) return;
    const current = matches.get(entry);
    if (!current || priority(match) < priority(current)) matches.set(entry, match);
  };

  if (query.japanese.length > 0) {
    for (const [entry, match] of findJapanese(index, query.japanese)) keep(entry, match);
  }
  if (query.gloss) {
    for (const { entry, exact } of findByGloss(index, query.gloss, lang, limit, accept)) {
      keep(entry, { kind: "gloss", exact });
    }
  }
  // Spelling mistakes are only considered when nothing matches as typed.
  const kanaForms = query.japanese.filter((f) => !hasKanji(f));
  if (kanaForms.length > 0 && ![...matches.values()].some(isStrong)) {
    for (const [entry, { reading, distance }] of findFuzzy(index, kanaForms)) {
      keep(entry, { kind: "fuzzy", reading });
      fuzzyDistance.set(entry, distance);
    }
  }
  if (query.japanese.length > 0 && matches.size < limit) {
    for (const entry of findByPrefix(index, query.japanese, limit, accept))
      keep(entry, { kind: "prefix" });
  }
  if (matches.size === 0 && query.gloss) {
    const corrected = findByCorrectedGloss(index, query.gloss, limit, accept);
    if (corrected) {
      for (const entry of corrected.entries)
        keep(entry, { kind: "fuzzy", reading: corrected.label });
    }
  }
  if (matches.size === 0) return { query, results: [] };

  const ids = [...matches.keys()];
  const order = new Map(ids.map((id, i) => [id, i]));
  const rankOf = (entry: number) => index.entries[entry]?.rank ?? 1000;
  const sorted = ids
    .sort((a, b) => {
      const ma = matches.get(a) as Match;
      const mb = matches.get(b) as Match;
      return (
        priority(ma) - priority(mb) ||
        reasonCount(ma) - reasonCount(mb) ||
        (ma.kind === "gloss" ? (order.get(a) ?? 0) - (order.get(b) ?? 0) : 0) ||
        bestFrequency(index, a) - bestFrequency(index, b) ||
        fuzzyRank(rankOf(a), fuzzyDistance.get(a)) - fuzzyRank(rankOf(b), fuzzyDistance.get(b))
      );
    })
    .slice(0, limit);

  return {
    query,
    results: sorted.map((entry) => {
      const e = index.entries[entry] as StaticEntry;
      return { ...toResult(e, lang), rank: e.rank, match: matches.get(entry) as Match };
    }),
  };
}

function toResult(e: StaticEntry, lang: Lang): Omit<SearchResult, "match" | "rank"> {
  const glossLang: Lang = e.senses[lang].length > 0 ? lang : "en";
  return {
    id: e.id,
    jlpt: e.jlpt,
    frequency: e.frequencies.length > 0 ? Math.min(...e.frequencies.map((f) => f.rank)) : null,
    kanji: e.kanji.map((k) => k.text),
    readings: e.readings.map((r) => r.text),
    senses: e.senses[glossLang].map((s) => ({
      partsOfSpeech: s.partsOfSpeech,
      glosses: s.glosses,
      machineModel: s.machineModel,
      info: s.info,
    })),
    glossLang,
  };
}

/** Exact and deinflected matches on kanji forms and readings. */
function findJapanese(index: DictionaryIndex, forms: string[]): Map<number, Match> {
  const candidates = forms.flatMap((f) => deinflect(f));
  const terms = [...new Set(candidates.map((c) => c.term))];
  const kana = [...new Set(terms.map((t) => katakanaToHiragana(t)))];

  const hits: { entry: number; text: string }[] = [];
  for (const t of terms)
    for (const entry of index.kanji.get(t) ?? []) hits.push({ entry, text: t });
  for (const k of kana)
    for (const entry of index.readings.get(k) ?? []) hits.push({ entry, text: k });

  const result = new Map<number, Match>();
  for (const hit of hits) {
    for (const c of candidates) {
      if (c.term !== hit.text && katakanaToHiragana(c.term) !== hit.text) continue;
      if (!matchesPartOfSpeech(c.types, index.partsOfSpeech[hit.entry] ?? [])) continue;
      const match: Match =
        c.reasons.length === 0
          ? { kind: "exact" }
          : { kind: "deinflected", form: c.term, reasons: c.reasons };
      const current = result.get(hit.entry);
      if (
        !current ||
        priority(match) < priority(current) ||
        (match.kind === "deinflected" &&
          current.kind === "deinflected" &&
          match.reasons.length < current.reasons.length)
      ) {
        result.set(hit.entry, match);
      }
    }
  }
  return result;
}

/** Kana queries of this many characters or more also accept one spelling mistake. */
export const TYPO_MIN_LENGTH = 4;

/**
 * True when `candidate` is `query` with one mistake, for queries long enough to forgive one (see
 * TYPO_MIN_LENGTH): a character replaced, added or removed, or two neighbouring characters swapped
 * ("まなけもの" → "なまけもの", where ま and な trade places). Shorter queries are not corrected.
 */
export function isOneTypoAway(query: string, candidate: string): boolean {
  if (query.length < TYPO_MIN_LENGTH || query === candidate) return false;
  if (Math.abs(query.length - candidate.length) > 1) return false;
  if (query.length === candidate.length) {
    const differing = [...query].flatMap((c, i) => (c === candidate[i] ? [] : [i]));
    const [first, second] = differing;
    if (
      differing.length === 2 &&
      second === (first ?? -2) + 1 &&
      query[first ?? 0] === candidate[second ?? 0] &&
      query[second ?? 0] === candidate[first ?? 0]
    ) {
      return true;
    }
  }
  return editDistance(query, candidate, 1) <= 1;
}

/**
 * Readings whose forgiving spelling key (looseKana) matches the query's, with how many
 * characters longer or shorter that reading is than the query.
 */
function findFuzzy(
  index: DictionaryIndex,
  forms: string[],
): Map<number, { reading: string; distance: number }> {
  const kana = forms.map((f) => katakanaToHiragana(f));
  const keys = [...new Set(kana.map(looseKana))].filter(Boolean);
  const hits = keys
    .flatMap((key) => index.loose.get(key) ?? [])
    .sort((a, b) => a.position - b.position);
  const found = new Map<number, { reading: string; distance: number }>();
  for (const hit of hits) {
    const lengths = kana.filter((k) => looseKana(k) === hit.loose).map((k) => [...k].length);
    const distance = Math.min(...lengths.map((n) => Math.abs([...hit.hiragana].length - n)));
    const current = found.get(hit.entry);
    if (!current || distance < current.distance)
      found.set(hit.entry, { reading: hit.text, distance });
  }
  if (found.size === 0) {
    // Nothing matches the spelling as a whole: accept a reading one mistake away ("まなけもの").
    index.entries.forEach((entry, i) => {
      for (const reading of entry.readings) {
        const typo = kana.find((k) => isOneTypoAway(k, reading.hiragana));
        if (typo === undefined) continue;
        const distance = Math.abs([...reading.hiragana].length - [...typo].length);
        const current = found.get(i);
        if (!current || distance < current.distance)
          found.set(i, { reading: reading.text, distance });
      }
    });
  }
  return found;
}

function findByPrefix(
  index: DictionaryIndex,
  forms: string[],
  limit: number,
  accept: (entry: number) => boolean,
): number[] {
  const kana = forms.map((f) => katakanaToHiragana(f));
  const hits: number[] = [];
  index.entries.forEach((e, i) => {
    if (
      accept(i) &&
      (e.kanji.some((k) => forms.some((f) => k.text.startsWith(f))) ||
        e.readings.some((r) => kana.some((k) => r.hiragana.startsWith(k))))
    ) {
      hits.push(i);
    }
  });
  return hits
    .sort((a, b) => {
      const ea = index.entries[a] as StaticEntry;
      const eb = index.entries[b] as StaticEntry;
      return ea.rank - eb.rank || ea.id - eb.id;
    })
    .slice(0, limit);
}

/**
 * Entries with a gloss containing all the query's words, in either language. Glosses in the
 * requested language rank first. Ordering, best first: the gloss is the query itself (ignoring
 * a trailing note), in the entry's first sense; then the same in a later sense; then other
 * glosses, first sense before later senses; ties broken by commonness.
 */
function findByGloss(
  index: DictionaryIndex,
  text: string,
  selected: Lang,
  limit: number,
  accept: (entry: number) => boolean,
): { entry: number; exact: boolean }[] {
  const words = [...new Set(glossWords(text))];
  if (words.length === 0) return [];
  const postings = words.map((w) => postingsFor(index, w));
  if (postings.some((p) => p.length === 0)) return [];
  postings.sort((a, b) => a.length - b.length);
  const [smallest, ...others] = postings as [number[], ...number[][]];
  const otherSets = others.map((p) => new Set(p));
  const queryGloss = fold(text);
  const otherLang: Lang = selected === "en" ? "fr" : "en";

  const scored: { entry: number; score: number }[] = [];
  for (const entry of smallest) {
    if (!accept(entry) || !otherSets.every((s) => s.has(entry))) continue;
    const e = index.entries[entry] as StaticEntry;
    const own = scoreGloss(e, selected, words, queryGloss);
    const other = scoreGloss(e, otherLang, words, queryGloss);
    const score = Math.min(
      own ?? Number.POSITIVE_INFINITY,
      other === null ? Number.POSITIVE_INFINITY : other + OTHER_LANG_PENALTY,
    );
    if (Number.isFinite(score)) scored.push({ entry, score });
  }
  // Ordering: the match, then the best frequency rank in any corpus (entries without one last),
  // then JMdict commonness, then the id.
  scored.sort(
    (a, b) =>
      a.score - b.score ||
      bestFrequency(index, a.entry) - bestFrequency(index, b.entry) ||
      (index.entries[a.entry]?.rank ?? 0) - (index.entries[b.entry]?.rank ?? 0) ||
      (index.entries[a.entry]?.id ?? 0) - (index.entries[b.entry]?.id ?? 0),
  );
  return scored.slice(0, limit).map(({ entry, score }) => ({ entry, exact: score < 2 }));
}

/**
 * Entries for a query whose words are misspelled ("meditera" → mediterranean): each word is
 * replaced by the gloss words within one or two letters of it, and every word must match.
 * Used only when nothing else matched, and labelled with the corrected words.
 */
function findByCorrectedGloss(
  index: DictionaryIndex,
  text: string,
  limit: number,
  accept: (entry: number) => boolean,
): { entries: number[]; label: string } | null {
  const words = [...new Set(glossWords(text))];
  if (words.length === 0) return null;
  let entries: number[] | null = null;
  const labels: string[] = [];
  for (const word of words) {
    const exact = postingsFor(index, word);
    const options = exact.length > 0 ? [word] : nearestWords(index, word);
    if (options.length === 0) return null;
    const found = new Set<number>();
    for (const option of options) for (const e of postingsFor(index, option)) found.add(e);
    const sorted = [...found];
    entries = entries === null ? sorted : entries.filter((e) => found.has(e));
    labels.push(surfaceOf(index, options[0] ?? word));
  }
  if (!entries || entries.length === 0) return null;
  entries.sort(
    (a, b) =>
      (index.entries[a]?.rank ?? 1000) - (index.entries[b]?.rank ?? 1000) ||
      (index.entries[a]?.id ?? 0) - (index.entries[b]?.id ?? 0),
  );
  return { entries: entries.filter(accept).slice(0, limit), label: labels.join(" ") };
}

/** The gloss words closest to `word` (by its start): none for words under 4 letters. */
function nearestWords(index: DictionaryIndex, word: string): string[] {
  const max = word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0;
  if (max === 0) return [];
  let best = max + 1;
  let nearest: string[] = [];
  for (const lang of ["en", "fr"] as const) {
    for (const candidate of index.glossWords[lang].keys()) {
      // The word may be a typo of the start of a longer word: "meditera" for "mediterra…".
      const d = closestStart(word, candidate, max);
      if (d > max) continue;
      if (d < best) {
        best = d;
        nearest = [];
      }
      if (d === best && !nearest.includes(candidate)) nearest.push(candidate);
    }
  }
  return nearest;
}

const surfaceOf = (index: DictionaryIndex, stem: string) => index.surfaceForm.get(stem) ?? stem;

/** Distance from `word` to the start of `candidate` (or to the whole of it), at most max + 1. */
function closestStart(word: string, candidate: string, max: number): number {
  let best = max + 1;
  const from = Math.max(1, word.length - max);
  const to = Math.min(candidate.length, word.length + max);
  for (let length = from; length <= to; length++) {
    best = Math.min(best, editDistance(word, candidate.slice(0, length), max));
  }
  return best;
}

/** Levenshtein distance, or max + 1 as soon as it is known to be larger than `max`. */
function editDistance(a: string, b: string, max: number): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(
        (prev[j] ?? Infinity) + 1,
        (cur[j - 1] ?? Infinity) + 1,
        (prev[j - 1] ?? Infinity) + cost,
      );
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length] ?? max + 1;
}

/** Entry indices with a gloss word matching `word` in either language, sorted. */
function postingsFor(index: DictionaryIndex, word: string): number[] {
  const found = new Set<number>();
  for (const lang of ["en", "fr"] as const) {
    for (const [gloss, entries] of index.glossWords[lang]) {
      if (!wordMatches(gloss, word)) continue;
      for (const entry of entries) found.add(entry);
    }
  }
  return [...found].sort((a, b) => a - b);
}

/**
 * Lower is better: 0–1 for an exact gloss (first sense, or a later one), 2–3 for other glosses
 * containing every query word. Null when no gloss in `lang` does.
 */
function scoreGloss(
  e: StaticEntry,
  lang: Lang,
  words: string[],
  queryGloss: string,
): number | null {
  let best: number | null = null;
  e.senses[lang].forEach((sense, si) => {
    for (const g of sense.glosses) {
      const gWords = glossWords(g);
      if (!words.every((w) => gWords.some((gw) => wordMatches(gw, w)))) continue;
      const inexact = normalizeGloss(g) === queryGloss ? 0 : 1;
      const score = inexact * 2 + (si > 0 ? 1 : 0);
      if (best === null || score < best) best = score;
    }
  });
  return best;
}

/**
 * The index without its entries, as text: building it from the entries is the slow part of
 * loading the static site, so the browser keeps this text and restores it on the next visit
 * (see restoreDictionaryIndex).
 */
/**
 * Entry numbers in a list are ascending: stored as differences from the previous one, they take
 * far less space once compressed.
 */
const deltas = (list: number[]): number[] => {
  let previous = 0;
  return list.map((n) => {
    const d = n - previous;
    previous = n;
    return d;
  });
};
const undeltas = (list: number[]): number[] => {
  let current = 0;
  return list.map((d) => {
    current += d;
    return current;
  });
};
const deltaMap = (m: Map<string, number[]>): [string, number[]][] =>
  [...m].map(([key, list]) => [key, deltas(list)]);

export function serializeDictionaryIndex(index: DictionaryIndex): unknown {
  return {
    kanji: deltaMap(index.kanji),
    readings: deltaMap(index.readings),
    // Only where each hit is: its text comes from the entry itself.
    loose: [...index.loose].map(([key, hits]) => [key, hits.map((h) => [h.entry, h.position])]),
    glossWords: { en: deltaMap(index.glossWords.en), fr: deltaMap(index.glossWords.fr) },
    surfaceForm: [...index.surfaceForm],
  };
}

/**
 * Rebuilds an index from serializeDictionaryIndex, for the entries it was built from. The small
 * tables that follow from the entries (ids, parts of speech, misc tags) are rebuilt here.
 */
export function restoreDictionaryIndex(data: unknown, entries: StaticEntry[]): DictionaryIndex {
  const p = data as {
    kanji: [string, number[]][];
    readings: [string, number[]][];
    loose: [string, [number, number][]][];
    glossWords: { en: [string, number[]][]; fr: [string, number[]][] };
    surfaceForm: [string, string][];
  };
  const byId = new Map<number, number>();
  const partsOfSpeech: string[][] = [];
  const misc: string[][] = [];
  entries.forEach((e, i) => {
    byId.set(e.id, i);
    const pos = new Set<string>();
    const tags = new Set<string>();
    for (const lang of ["en", "fr"] as const) {
      for (const sense of e.senses[lang]) {
        for (const t of sense.partsOfSpeech) pos.add(t);
        for (const t of sense.misc) tags.add(t);
      }
    }
    partsOfSpeech.push([...pos]);
    misc.push([...tags]);
  });
  const loose = new Map<string, LooseHit[]>(
    p.loose.map(([key, hits]) => [
      key,
      hits.map(([entry, position]) => {
        const reading = entries[entry]?.readings[position];
        return {
          entry,
          position,
          text: reading?.text ?? "",
          hiragana: reading?.hiragana ?? "",
          loose: key,
        };
      }),
    ]),
  );
  return {
    entries,
    byId,
    partsOfSpeech,
    misc,
    kanji: new Map(p.kanji.map(([k, list]) => [k, undeltas(list)])),
    readings: new Map(p.readings.map(([k, list]) => [k, undeltas(list)])),
    loose,
    glossWords: {
      en: new Map(p.glossWords.en.map(([k, list]) => [k, undeltas(list)])),
      fr: new Map(p.glossWords.fr.map(([k, list]) => [k, undeltas(list)])),
    },
    surfaceForm: new Map(p.surfaceForm),
  };
}
