/**
 * "neko #noun" keeps the entries that have a sense of that part of speech. Each condition of a
 * filter is a POSIX regular expression on one of a sense's tag lists (part of speech or misc),
 * so the same pattern can run in JavaScript (static index) and in PostgreSQL (`~`). A filter
 * needs all its conditions; each may be met by any sense of the entry.
 */
type Condition =
  | { field: "partsOfSpeech" | "misc"; tag: string }
  | { field: "rank"; max: number }
  | { field: "jlpt"; level: number };

const jlptFilter = (level: number) => ({
  words: [`jlpt${level}`],
  conditions: [{ field: "jlpt", level }] as const,
});

const FILTERS = {
  /** A common word: JMdict gives it a priority tag (news1, ichi1, nf01…), so its rank is below 1000. */
  common: { words: ["commun"], conditions: [{ field: "rank", max: 999 }] },
  /** A word of one JLPT level (OpenJLPT's lists): jlpt1 is N1, the hardest. */
  jlpt1: jlptFilter(1),
  jlpt2: jlptFilter(2),
  jlpt3: jlptFilter(3),
  jlpt4: jlptFilter(4),
  jlpt5: jlptFilter(5),
  expression: { words: ["exp"], conditions: [{ field: "partsOfSpeech", tag: "^exp$" }] },
  noun: { words: ["noun"], conditions: [{ field: "partsOfSpeech", tag: "^n(-|$)" }] },
  verb: { words: ["verb"], conditions: [{ field: "partsOfSpeech", tag: "^v" }] },
  adj: { words: ["adj"], conditions: [{ field: "partsOfSpeech", tag: "^adj-" }] },
  adv: { words: ["adv"], conditions: [{ field: "partsOfSpeech", tag: "^adv(-to)?$" }] },
  yoji: { words: ["yoji"], conditions: [{ field: "misc", tag: "^yoji$" }] },
  /** A proverb (ことわざ): a sense marked as a proverb (misc "proverb"), as JMdict tags them. */
  proverb: { words: ["proverb"], conditions: [{ field: "misc", tag: "^proverb$" }] },
  /** An idiomatic expression: a sense marked idiomatic (misc "id") and a phrase (part of speech "exp"). */
  idiom: {
    words: ["id"],
    conditions: [
      { field: "misc", tag: "^id$" },
      { field: "partsOfSpeech", tag: "^exp$" },
    ],
  },
} as const satisfies Record<string, { words: readonly string[]; conditions: readonly Condition[] }>;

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

/** The conditions of a filter: each sense field and the tag pattern it must match. */
export function filterConditions(name: FilterName): readonly Condition[] {
  return FILTERS[name].conditions;
}

/**
 * Pulls the known "#filter" words out of a query. Unknown hashtags (and "#kanji", which is a
 * navigation shortcut, see kanjiQueryLiterals) stay in the text.
 */
export function parseFilters(input: string): { text: string; filters: FilterName[] } {
  const filters: FilterName[] = [];
  const text = input
    .replace(/#(\p{L}[\p{L}\p{N}]*)/gu, (whole, word: string) => {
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
 * True when every filter's conditions are met by the tags of an entry's senses: its
 * part-of-speech tags and its misc tags.
 */
export function matchesFilters(
  filters: FilterName[],
  partsOfSpeech: string[],
  misc: string[] = [],
  rank = 1000,
  jlpt: number | null = null,
): boolean {
  return filters.every((name) =>
    FILTERS[name].conditions.every((condition) => {
      if (condition.field === "rank") return rank <= condition.max;
      if (condition.field === "jlpt") return jlpt === condition.level;
      const pattern = new RegExp(condition.tag);
      const tags = condition.field === "misc" ? misc : partsOfSpeech;
      return tags.some((t) => pattern.test(t));
    }),
  );
}
