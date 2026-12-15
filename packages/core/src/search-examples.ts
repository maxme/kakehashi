import type { Lang } from "./static-data";

/**
 * Example searches shown before anything is searched: common words, typed the way a reader
 * types them. `note` names the kind of input (keys of `messages().examples`); a picked set never
 * holds two entries of the same kind.
 */
export const SEARCH_EXAMPLES = [
  { q: "neko", note: "romaji" },
  { q: "mizu", note: "romaji" },
  { q: "arigatou", note: "romaji" },
  { q: "たべる", note: "hiragana" },
  { q: "みず", note: "hiragana" },
  { q: "がっこう", note: "hiragana" },
  { q: "学校", note: "kanji" },
  { q: "電車", note: "kanji" },
  { q: "日本語", note: "kanji" },
  { q: "食べなかった", note: "conjugated" },
  { q: "行きたい", note: "conjugated" },
  { q: "konichiwa", note: "approximate" },
  { q: "ohayou", note: "approximate" },
  { q: "tōkyō", note: "macrons" },
  { q: "ryokō", note: "macrons" },
  { q: "cat", note: "english" },
  { q: "water", note: "english" },
  { q: "house", note: "english" },
  { q: "chat", note: "french" },
  { q: "maison", note: "french" },
  { q: "eau", note: "french" },
  { q: "cat #noun", note: "filter" },
  { q: "eat #verb", note: "filter" },
] as const;

export type SearchExample = (typeof SEARCH_EXAMPLES)[number];

/** Returns a shuffled copy of `items` (Fisher–Yates); `items` is not changed. */
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Picks up to `count` examples at random, one per kind of input, so no kind appears twice.
 * In English the French-word examples are left out; in French, the English-word ones.
 */
export function pickSearchExamples(
  lang: Lang,
  count: number,
  random: () => number = Math.random,
): SearchExample[] {
  const byKind = new Map<string, SearchExample[]>();
  for (const e of SEARCH_EXAMPLES) {
    if (e.note === (lang === "en" ? "french" : "english")) continue;
    byKind.set(e.note, [...(byKind.get(e.note) ?? []), e]);
  }
  const picks = [...byKind.values()].map((group) => shuffled(group, random)[0] as SearchExample);
  return shuffled(picks, random).slice(0, count);
}
