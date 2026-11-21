import { describe, expect, it } from "vitest";
import {
  decodeEntry,
  encodeDetails,
  encodeEntry,
  expressionsByWord,
  type StaticEntry,
  withDetails,
} from "./static-data";

const sense = (glosses: string[], partsOfSpeech: string[] = []) => ({
  partsOfSpeech,
  fields: [],
  misc: [],
  info: null,
  glosses,
  machineModel: null,
});

const word = (
  id: number,
  rank: number,
  kanji: string[],
  reading: string,
  en: string[],
  pos: string[] = [],
): StaticEntry => ({
  id,
  rank,
  jlpt: null,
  kanji: kanji.map((text) => ({ text, info: [] })),
  readings: [
    {
      text: reading,
      hiragana: reading,
      romaji: reading,
      loose: reading,
      noKanji: kanji.length === 0,
      restrictTo: [],
    },
  ],
  senses: { en: [sense(en, pos)], fr: [] },
  sentences: [],
  frequencies: [],
  expressions: [],
  kanjiReadings: [],
  furigana: null,
});

const entries = [
  word(1, 100, ["雨"], "あめ", ["rain"], ["n"]),
  word(
    2,
    50,
    ["雨降って地固まる"],
    "あめふってじかたまる",
    ["after the rain, the ground hardens"],
    ["exp"],
  ),
  word(3, 200, ["大雨"], "おおあめ", ["heavy rain"], ["n"]),
  word(4, 300, ["雨が降る"], "あめがふる", ["to rain"], ["exp"]),
  word(5, 400, ["猫"], "ねこ", ["cat"], ["n"]),
];

describe("expressionsByWord", () => {
  it("lists the expressions whose written forms contain the word's kanji, most common first", () => {
    const found = expressionsByWord(entries, 10);
    expect(found.get(1)?.map((x) => x.id)).toEqual([2, 4]);
    expect(found.get(1)?.[0]).toMatchObject({
      kanji: "雨降って地固まる",
      reading: "あめふってじかたまる",
      gloss: { en: "after the rain, the ground hardens", fr: null },
    });
  });

  it("leaves out the word itself and words that are not expressions", () => {
    const found = expressionsByWord(entries, 10);
    expect(found.get(2)).toBeUndefined();
    expect(found.get(5)).toBeUndefined();
  });

  it("applies the limit", () => {
    expect(expressionsByWord(entries, 1).get(1)).toHaveLength(1);
  });
});

describe("encodeEntry / decodeEntry", () => {
  it("keeps frequencies and expressions", () => {
    const e: StaticEntry = {
      ...(entries[0] as StaticEntry),
      frequencies: [
        { source: "newspapers", rank: 1483, usage: 0.1 },
        { source: "anime", rank: 1234, usage: null },
      ],
      expressions: [
        {
          id: 2,
          kanji: "雨降って地固まる",
          reading: "あめふってじかたまる",
          gloss: { en: "after the rain", fr: null },
        },
      ],
      kanjiReadings: [["雨", ["あめ", "う"]]],
      furigana: [{ text: "雨", reading: "あめ" }, { text: "降" }],
    };
    // The search part holds the words and senses; the details come back with withDetails.
    const search = decodeEntry(encodeEntry(e));
    expect(search).toEqual({
      ...e,
      expressions: [],
      kanjiReadings: [],
      furigana: null,
      sentences: [],
    });
    expect(withDetails(search, encodeDetails(e))).toEqual(e);
  });
});
