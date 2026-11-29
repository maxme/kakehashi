import { hiraganaHint } from "./hiragana-hint";
import { katakanaToHiragana } from "./kana";
import { hasKanji } from "./script";
import type { DictionaryIndex } from "./search-index";

const KANA_ONLY = /^[\u3041-\u3096\u30A1-\u30FA\u30FC]+$/u;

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

/**
 * Entries whose kanji (for a prefix with kanji) or reading (for a kana prefix) starts with the
 * prefix, most common first. Up to `limit` entry indices; nothing for an empty prefix.
 */
export function prefixSuggestions(index: DictionaryIndex, prefix: string, limit = 8): number[] {
  if (!prefix) return [];
  const hasKanji = /\p{Script=Han}/u.test(prefix);
  const map = hasKanji ? index.kanji : index.readings;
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
 * The prefix to suggest words for while typing: the hiragana of kana (katakana is converted), the
 * kanji as typed, or the hiragana a romaji word reads as. Null when no suggestion applies (empty,
 * too long, hashtags, several words, or romaji that is not Japanese).
 */
export function suggestionPrefix(input: string): string | null {
  const typed = input.trim();
  if (!typed || typed.length > 20 || /[#\s]/.test(typed)) return null;
  if (hasKanji(typed) || KANA_ONLY.test(typed)) return katakanaToHiragana(typed);
  return hiraganaHint(typed);
}
