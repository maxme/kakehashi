import { describe, expect, it } from "vitest";
import {
  buildDictionaryIndex,
  prefixSuggestions,
  type StaticEntry,
  suggestionPrefix,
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
