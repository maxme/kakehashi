/**
 * "neko #noun" keeps the entries that have a sense of that part of speech. Each filter is a
 * POSIX regular expression on JMdict's part-of-speech tags, so the same pattern can run in
 * JavaScript (static index) and in PostgreSQL (`~`).
 */
const FILTERS = {
  expression: { words: ["exp"], tag: "^exp$" },
  noun: { words: ["noun"], tag: "^n(-|$)" },
  verb: { words: ["verb"], tag: "^v" },
  adj: { words: ["adj"], tag: "^adj-" },
  adv: { words: ["adv"], tag: "^adv(-to)?$" },
  yoji: { words: ["yoji"], tag: "^yoji$" },
} as const;

export type FilterName = keyof typeof FILTERS;

const WORD_TO_FILTER = new Map<string, FilterName>(
  (Object.keys(FILTERS) as FilterName[]).flatMap((name) =>
    FILTERS[name].words.map((word) => [word, name] as const),
  ),
);

/** Every filter, in the order the search menu lists them. */
export const FILTER_NAMES = Object.keys(FILTERS) as FilterName[];

/** The hashtag that selects a filter, as typed in the search box: "#exp". */
export function filterHashtag(name: FilterName): string {
  return `#${FILTERS[name].words[0]}`;
}

/** The part-of-speech tag pattern of a filter, for matching in SQL with `~`. */
export function filterTagPattern(name: FilterName): string {
  return FILTERS[name].tag;
}

/**
 * Pulls the known "#filter" words out of a query. Unknown hashtags (and "#kanji", which is a
 * navigation shortcut, see kanjiQueryLiteral) stay in the text.
 */
export function parseFilters(input: string): { text: string; filters: FilterName[] } {
  const filters: FilterName[] = [];
  const text = input
    .replace(/#(\p{L}+)/gu, (whole, word: string) => {
      const name = WORD_TO_FILTER.get(word.toLowerCase());
      if (!name) return whole;
      if (!filters.includes(name)) filters.push(name);
      return " ";
    })
    .replace(/\s+/g, " ")
    .trim();
  return { text, filters };
}

/** True when every filter has a part-of-speech tag among these tags (an entry's senses). */
export function matchesFilters(filters: FilterName[], partsOfSpeech: string[]): boolean {
  return filters.every((name) => {
    const pattern = new RegExp(FILTERS[name].tag);
    return partsOfSpeech.some((tag) => pattern.test(tag));
  });
}
