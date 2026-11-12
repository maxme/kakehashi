/**
 * "neko #noun" keeps the entries that have a sense of that part of speech. Each filter is a
 * POSIX regular expression on one of JMdict's tag lists of a sense, so the same pattern can run
 * in JavaScript (static index) and in PostgreSQL (`~`). "yoji" is a JMdict misc tag, not a
 * part of speech.
 */
const FILTERS = {
  expression: { words: ["exp"], tag: "^exp$", field: "partsOfSpeech" },
  noun: { words: ["noun"], tag: "^n(-|$)", field: "partsOfSpeech" },
  verb: { words: ["verb"], tag: "^v", field: "partsOfSpeech" },
  adj: { words: ["adj"], tag: "^adj-", field: "partsOfSpeech" },
  adv: { words: ["adv"], tag: "^adv(-to)?$", field: "partsOfSpeech" },
  yoji: { words: ["yoji"], tag: "^yoji$", field: "misc" },
  idiom: { words: ["id"], tag: "^id$", field: "misc" },
} as const;

/** The sense field a filter reads: its part-of-speech tags or its misc tags. */
export function filterField(name: FilterName): "partsOfSpeech" | "misc" {
  return FILTERS[name].field;
}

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

/**
 * True when every filter has a matching tag among the tags of an entry's senses: its
 * part-of-speech tags and its misc tags.
 */
export function matchesFilters(
  filters: FilterName[],
  partsOfSpeech: string[],
  misc: string[] = [],
): boolean {
  return filters.every((name) => {
    const pattern = new RegExp(FILTERS[name].tag);
    const tags = FILTERS[name].field === "misc" ? misc : partsOfSpeech;
    return tags.some((tag) => pattern.test(tag));
  });
}
