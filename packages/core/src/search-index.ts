import { deinflect, matchesPartOfSpeech, type Reason } from "./deinflect";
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
  | { kind: "prefix" };

export interface SearchResult {
  id: number;
  kanji: string[];
  readings: string[];
  /** Senses in the requested language, or English when the entry has none. */
  senses: { partsOfSpeech: string[]; glosses: string[]; machineModel: string | null }[];
  glossLang: Lang;
  /** Commonness; lower is more common. */
  rank: number;
  match: Match;
}

export interface DictionaryIndex {
  entries: StaticEntry[];
  /** Entry index by JMdict id. */
  byId: Map<number, number>;
  partsOfSpeech: string[][];
  kanji: Map<string, number[]>;
  readings: Map<string, number[]>;
  loose: Map<string, LooseHit[]>;
  /** Entry indices whose glosses contain each stemmed word, per language. */
  glossWords: Record<Lang, Map<string, number[]>>;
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
  }
}
const isStrong = (match: Match) => priority(match) < priority({ kind: "fuzzy", reading: "" });

/** Among fuzzy matches, a reading whose length differs more from the query ranks lower. */
const FUZZY_PENALTY = 40;
const fuzzyRank = (rank: number, distance: number | undefined) =>
  distance === undefined ? rank : rank + FUZZY_PENALTY * distance;

const STOP_WORDS: Record<Lang, Set<string>> = {
  en: new Set([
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
  ]),
  fr: new Set(["le", "la", "les", "un", "une", "des", "de", "du", "et", "en", "au", "aux", "a"]),
};

/** Words of a gloss, lowercased, without accents and stop words, stemmed by suffix only. */
export function glossWords(text: string, lang: Lang): string[] {
  const words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .match(/[\p{L}\p{N}]+/gu);
  if (!words) return [];
  return words.filter((w) => !STOP_WORDS[lang].has(w)).map((w) => stem(w));
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

/** A gloss without its trailing parenthetical note, lowercased: "cat (esp. …)" → "cat". */
const normalizeGloss = (text: string) =>
  text
    .replace(/\s*\(.*\)$/, "")
    .trim()
    .toLowerCase();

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
    kanji: new Map(),
    readings: new Map(),
    loose: new Map(),
    glossWords: { en: new Map(), fr: new Map() },
  };
  entries.forEach((e, i) => {
    index.byId.set(e.id, i);
    const pos = new Set<string>();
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
        for (const p of s.partsOfSpeech) pos.add(p);
        for (const g of s.glosses) {
          for (const word of glossWords(g, lang)) {
            const list = index.glossWords[lang].get(word);
            if (!list) index.glossWords[lang].set(word, [i]);
            else if (list[list.length - 1] !== i) list.push(i);
          }
        }
      }
    }
    index.partsOfSpeech.push([...pos]);
  });
  return index;
}

/** Entries matching a query (typed in romaji, kana, kanji, English or French), best first. */
export function searchDictionary(
  index: DictionaryIndex,
  input: string,
  { lang = "en", limit = 30 }: { lang?: Lang; limit?: number } = {},
): { query: ReturnType<typeof normalizeQuery>; results: SearchResult[] } {
  const query = normalizeQuery(input);
  const matches = new Map<number, Match>();
  const fuzzyDistance = new Map<number, number>();
  const keep = (entry: number, match: Match) => {
    const current = matches.get(entry);
    if (!current || priority(match) < priority(current)) matches.set(entry, match);
  };

  if (query.japanese.length > 0) {
    for (const [entry, match] of findJapanese(index, query.japanese)) keep(entry, match);
  }
  if (query.gloss) {
    for (const { entry, exact } of findByGloss(index, query.gloss, lang, limit)) {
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
    for (const entry of findByPrefix(index, query.japanese, limit)) keep(entry, { kind: "prefix" });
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
        (ma.kind === "gloss" ? (order.get(a) ?? 0) - (order.get(b) ?? 0) : 0) ||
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
    kanji: e.kanji.map((k) => k.text),
    readings: e.readings.map((r) => r.text),
    senses: e.senses[glossLang].map((s) => ({
      partsOfSpeech: s.partsOfSpeech,
      glosses: s.glosses,
      machineModel: s.machineModel,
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
  return found;
}

function findByPrefix(index: DictionaryIndex, forms: string[], limit: number): number[] {
  const kana = forms.map((f) => katakanaToHiragana(f));
  const hits: number[] = [];
  index.entries.forEach((e, i) => {
    if (
      e.kanji.some((k) => forms.some((f) => k.text.startsWith(f))) ||
      e.readings.some((r) => kana.some((k) => r.hiragana.startsWith(k)))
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
 * Entries with a gloss containing all the query's words, in the requested language. Ordering,
 * best first: the gloss is the query itself (ignoring a trailing note), in the entry's first
 * sense; then the same in a later sense; then other glosses, first sense before later senses;
 * ties broken by commonness.
 */
function findByGloss(
  index: DictionaryIndex,
  text: string,
  lang: Lang,
  limit: number,
): { entry: number; exact: boolean }[] {
  const words = [...new Set(glossWords(text, lang))];
  if (words.length === 0) return [];
  const postings = words.map((w) => index.glossWords[lang].get(w) ?? []);
  if (postings.some((p) => p.length === 0)) return [];
  postings.sort((a, b) => a.length - b.length);
  const [smallest, ...others] = postings as [number[], ...number[][]];
  const otherSets = others.map((p) => new Set(p));
  const queryGloss = text.toLowerCase().trim();

  const scored: { entry: number; score: number }[] = [];
  for (const entry of smallest) {
    if (!otherSets.every((s) => s.has(entry))) continue;
    const score = scoreGloss(index.entries[entry] as StaticEntry, lang, words, queryGloss);
    if (score !== null) scored.push({ entry, score });
  }
  scored.sort(
    (a, b) =>
      a.score - b.score ||
      (index.entries[a.entry]?.rank ?? 0) - (index.entries[b.entry]?.rank ?? 0) ||
      (index.entries[a.entry]?.id ?? 0) - (index.entries[b.entry]?.id ?? 0),
  );
  return scored.slice(0, limit).map(({ entry, score }) => ({ entry, exact: score < 2 }));
}

/** Lower is better: 0–1 for an exact gloss (sense 1 or later), 2–3 for other matching glosses. */
function scoreGloss(
  e: StaticEntry,
  lang: Lang,
  words: string[],
  queryGloss: string,
): number | null {
  let best: number | null = null;
  e.senses[lang].forEach((sense, si) => {
    for (const g of sense.glosses) {
      const gWords = new Set(glossWords(g, lang));
      if (!words.every((w) => gWords.has(w))) continue;
      const inexact = normalizeGloss(g) === queryGloss ? 0 : 1;
      const score = inexact * 2 + (si > 0 ? 1 : 0);
      if (best === null || score < best) best = score;
    }
  });
  return best;
}
