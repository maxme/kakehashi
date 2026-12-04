import { describe, expect, it } from "vitest";
import {
  buildDictionaryIndex,
  glossSuggestions,
  glossSuggestionWord,
  prefixSuggestions,
  type StaticEntry,
  suggestEntries,
  suggestionPrefix,
  suggestionQuery,
} from "./index";

const sense = (glosses: string[]) => ({
  partsOfSpeech: ["n"],
  fields: [],
  misc: [],
  info: null,
  glosses,
  machineModel: null,
});

const entry = (
  id: number,
  rank: number,
  kanji: string,
  hiragana: string,
  gloss: string,
): StaticEntry => ({
  id,
  rank,
  jlpt: null,
  kanji: kanji ? [{ text: kanji, info: [] }] : [],
  readings: [
    {
      text: hiragana,
      hiragana,
      romaji: hiragana,
      loose: hiragana,
      noKanji: !kanji,
      restrictTo: [],
    },
  ],
  senses: { en: [sense([gloss])], fr: [] },
  sentences: [],
  expressions: [],
  kanjiReadings: [],
  furigana: null,
  frequencies: [],
});

const index = buildDictionaryIndex([
  entry(1, 50, "猫", "ねこ", "cat"),
  entry(2, 300, "寝子", "ねこ", "sleeping child"),
  entry(3, 20, "", "ねこむ", "sleep deeply"),
  entry(4, 900, "", "ねじ", "screw"),
  entry(5, 10, "根", "ね", "root"),
]);
const ids = (prefix: string) => prefixSuggestions(index, prefix).map((i) => index.entries[i]?.id);

describe("prefixSuggestions", () => {
  it("lists the entries whose reading starts with the kana prefix, most common first", () => {
    expect(ids("ね")).toEqual([5, 3, 1, 2, 4]);
    expect(ids("ねこ")).toEqual([3, 1, 2]);
    expect(ids("ねこむ")).toEqual([3]);
  });

  it("lists the entries whose kanji start with a kanji prefix", () => {
    expect(ids("猫")).toEqual([1]);
    expect(ids("寝")).toEqual([2]);
    expect(ids("根")).toEqual([5]);
  });

  it("returns nothing when no reading or kanji starts with the prefix, or for an empty prefix", () => {
    expect(ids("き")).toEqual([]);
    expect(ids("")).toEqual([]);
  });

  it("limits the number of suggestions", () => {
    expect(prefixSuggestions(index, "ね", 2)).toHaveLength(2);
  });
});

describe("glossSuggestions", () => {
  const gloss = (word: string, lang: "en" | "fr" = "en") =>
    glossSuggestions(index, word, lang).map((i) => index.entries[i]?.id);

  it("lists the entries with a gloss that starts with the word typed, most common first", () => {
    expect(gloss("sleep")).toEqual([3, 2]);
    expect(gloss("cat")).toEqual([1]);
  });

  it("matches the stem of the word: a plural or -ing form finds the same entries", () => {
    expect(gloss("sleeping")).toEqual([3, 2]);
    expect(gloss("cats")).toEqual([1]);
  });

  it("only looks at the glosses of the language asked for", () => {
    expect(gloss("cat", "fr")).toEqual([]);
  });

  it("returns nothing for a stop word or an unknown word", () => {
    expect(gloss("the")).toEqual([]);
    expect(gloss("zebra")).toEqual([]);
  });
});

describe("suggestEntries", () => {
  const ids2 = (q: string, lang: "en" | "fr" = "en") =>
    suggestEntries(index, q, lang).map((i) => index.entries[i]?.id);

  it("suggests by reading or kanji first, and by gloss only when none matches", () => {
    expect(ids2("ne")).toEqual([5, 3, 1, 2, 4]);
    expect(ids2("猫")).toEqual([1]);
    expect(ids2("sleep")).toEqual([3, 2]);
  });

  it("suggests nothing for a word that matches neither a reading nor a gloss", () => {
    expect(ids2("zebra")).toEqual([]);
    expect(ids2("the house")).toEqual([]);
  });
});

describe("glossSuggestionWord", () => {
  it("takes a Latin word of two letters or more, in lower case", () => {
    expect(glossSuggestionWord("Chat")).toBe("chat");
    expect(glossSuggestionWord(" house ")).toBe("house");
    expect(glossSuggestionWord("école")).toBe("école");
  });

  it("takes nothing else: one letter, several words, punctuation, kana or kanji", () => {
    expect(glossSuggestionWord("a")).toBeNull();
    expect(glossSuggestionWord("the house")).toBeNull();
    expect(glossSuggestionWord("chat!")).toBeNull();
    expect(glossSuggestionWord("猫")).toBeNull();
    expect(glossSuggestionWord("ねこ")).toBeNull();
  });
});

describe("suggestionQuery", () => {
  it("trims the text typed, and takes nothing for an empty, long, spaced or hashtag input", () => {
    expect(suggestionQuery("  ねこ ")).toBe("ねこ");
    expect(suggestionQuery("")).toBeNull();
    expect(suggestionQuery("neko #noun")).toBeNull();
    expect(suggestionQuery("a".repeat(21))).toBeNull();
  });
});

describe("suggestionPrefix", () => {
  it("turns kana and kanji into the prefix to look up, katakana as hiragana", () => {
    expect(suggestionPrefix("ねこ")).toBe("ねこ");
    expect(suggestionPrefix("ネコ")).toBe("ねこ");
    expect(suggestionPrefix("猫")).toBe("猫");
  });

  it("turns romaji into the hiragana it reads as, and nothing for other text", () => {
    expect(suggestionPrefix("neko")).toBe("ねこ");
    expect(suggestionPrefix("cat")).toBeNull();
    expect(suggestionPrefix("neko #noun")).toBeNull();
    expect(suggestionPrefix("")).toBeNull();
    expect(suggestionPrefix("a".repeat(30))).toBeNull();
  });
});
