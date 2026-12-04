import { hiraganaHint } from "./hiragana-hint";
import { katakanaToHiragana } from "./kana";
import { hasKanji } from "./script";
import { type DictionaryIndex, glossWords } from "./search-index";
import type { Lang } from "./static-data";

const KANA_ONLY = /^[\u3041-\u3096\u30A1-\u30FA\u30FC]+$/u;
const LATIN_WORD = /^\p{Script=Latin}{2,}$/u;

/** Sorted keys of a map, cached per map: a prefix lookup is then a binary search. */
const sortedKeys = new WeakMap<Map<string, number[]>, string[]>();

function keysOf(map: Map<string, number[]>): string[] {
  let keys = sortedKeys.get(map);
  if (!keys) {
    keys = [...map.keys()].sort();
    sortedKeys.set(map, keys);
  }
  return keys;
}

/** First index whose key is not less than the prefix. */
function lowerBound(keys: string[], prefix: string): number {
  let lo = 0;
  let hi = keys.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((keys[mid] ?? "") < prefix) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Entry indices under the keys that start with the prefix, most common first, up to `limit`. */
function entriesUnder(
  index: DictionaryIndex,
  map: Map<string, number[]>,
  prefix: string,
  limit: number,
): number[] {
  const keys = keysOf(map);
  const found = new Set<number>();
  for (let i = lowerBound(keys, prefix); i < keys.length; i++) {
    const key = keys[i] ?? "";
    if (!key.startsWith(prefix)) break;
    for (const entry of map.get(key) ?? []) found.add(entry);
  }
  return [...found]
    .sort((a, b) => (index.entries[a]?.rank ?? 1000) - (index.entries[b]?.rank ?? 1000) || a - b)
    .slice(0, limit);
}

/**
 * Entries whose kanji (for a prefix with kanji) or reading (for a kana prefix) starts with the
 * prefix, most common first. Up to `limit` entry indices; nothing for an empty prefix.
 */
export function prefixSuggestions(index: DictionaryIndex, prefix: string, limit = 8): number[] {
  if (!prefix) return [];
  const hasKanji = /\p{Script=Han}/u.test(prefix);
  return entriesUnder(index, hasKanji ? index.kanji : index.readings, prefix, limit);
}

/**
 * The word typed in Latin letters, for suggestions by gloss (a French or English word that
 * leads to a Japanese entry). Null for anything else: a single word of two letters or more.
 */
export function glossSuggestionWord(input: string): string | null {
  const typed = input.trim();
  return LATIN_WORD.test(typed) ? typed.toLowerCase() : null;
}

/**
 * Entries with a gloss in `lang` that has a word starting with the stem of the typed word (see
 * glossSuggestionWord), most common first. Up to `limit` entry indices.
 */
export function glossSuggestions(
  index: DictionaryIndex,
  word: string,
  lang: Lang,
  limit = 8,
): number[] {
  const stem = glossWords(word)[0];
  if (!stem) return [];
  return entriesUnder(index, index.glossWords[lang], stem, limit);
}

/**
 * The entries to suggest for what is typed: those whose reading or kanji starts with it (romaji
 * is read as kana), or, when there are none, those with a gloss in `lang` starting with the Latin
 * word typed. The same rule as suggestWords in @kakehashi/db.
 */
export function suggestEntries(index: DictionaryIndex, q: string, lang: Lang, limit = 8): number[] {
  const prefix = suggestionPrefix(q);
  const found = prefix ? prefixSuggestions(index, prefix, limit) : [];
  if (found.length > 0) return found;
  const word = glossSuggestionWord(q);
  return word ? glossSuggestions(index, word, lang, limit) : [];
}

/**
 * The text to suggest for, while typing: trimmed, and short with no spaces or hashtags. Null
 * when no suggestion applies.
 */
export function suggestionQuery(input: string): string | null {
  const typed = input.trim();
  return !typed || typed.length > 20 || /[#\s]/.test(typed) ? null : typed;
}

/**
 * The prefix to suggest words for while typing: the hiragana of kana (katakana is converted), the
 * kanji as typed, or the hiragana a romaji word reads as. Null when no suggestion applies (empty,
 * too long, hashtags, several words, or romaji that is not Japanese).
 */
export function suggestionPrefix(input: string): string | null {
  const typed = suggestionQuery(input);
  if (!typed) return null;
  if (hasKanji(typed) || KANA_ONLY.test(typed)) return katakanaToHiragana(typed);
  return hiraganaHint(typed);
}
