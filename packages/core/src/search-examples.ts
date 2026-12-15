/**
 * Example searches shown before anything is searched: common words, typed the way a reader
 * types them. `note` names the kind of input (keys of `messages().examples`).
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
  { q: "tōkyō", note: "macrons" },
  { q: "cat", note: "english" },
  { q: "water", note: "english" },
  { q: "house", note: "english" },
  { q: "chat", note: "french" },
  { q: "maison", note: "french" },
  { q: "eau", note: "french" },
  { q: "cat #noun", note: "filter" },
] as const;

export type SearchExample = (typeof SEARCH_EXAMPLES)[number];

/** Picks `count` distinct entries of `pool` at random (Fisher–Yates on a copy; `pool` is not changed). */
export function pickSearchExamples<T>(
  pool: readonly T[],
  count: number,
  random: () => number = Math.random,
): T[] {
  const picked = [...pool];
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = picked[i] as T;
    picked[i] = picked[j] as T;
    picked[j] = tmp;
  }
  return picked.slice(0, count);
}
