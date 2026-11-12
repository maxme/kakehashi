import { describe, expect, it } from "vitest";
import { parseBccwjNewspapers, parseYomitanFrequency } from "./load-frequency";

// Columns 0-based: 2 reading, 3 lemma, 12 newspaper count, 18 newspaper usage.
const row = (reading: string, lemma: string, usage: string) =>
  [
    "1",
    "1",
    reading,
    lemma,
    "",
    "和",
    "名詞-普通名詞-一般",
    "名詞",
    "",
    "0",
    "0",
    "0",
    "3",
    "0",
    "0",
    "0",
    "0",
    "0",
    usage,
  ].join("\t");

describe("parseBccwjNewspapers", () => {
  it("reads the normalised newspaper usage of each lemma", () => {
    const text = ["header", row("アメ", "雨", "0.00680"), row("ネコ", "猫", "0.00120")].join("\n");
    expect(parseBccwjNewspapers(text)).toEqual([
      { term: "雨", reading: "アメ", rank: 1, usage: 0.0068 },
      { term: "猫", reading: "ネコ", rank: 2, usage: 0.0012 },
    ]);
  });

  it("sums the rows of one lemma and drops lemmas unused in newspapers", () => {
    const text = [
      "header",
      row("アメ", "雨", "0.00500"),
      row("アメ", "雨", "0.00180"),
      row("ウ", "雨", "0"),
    ].join("\n");
    const [rain] = parseBccwjNewspapers(text);
    expect(parseBccwjNewspapers(text)).toHaveLength(1);
    expect(rain?.usage).toBeCloseTo(0.0068, 10);
    expect(rain?.rank).toBe(1);
  });
});

describe("parseYomitanFrequency", () => {
  it("reads ranks from both Yomitan forms, with or without a reading", () => {
    const json = JSON.stringify([
      ["の", "freq", { value: 1, displayValue: "1㋕" }],
      ["乃", "freq", { reading: "の", frequency: { value: 1, displayValue: "1㋕" } }],
      ["猫", "freq", { reading: "ねこ", frequency: { value: 912, displayValue: "912" } }],
      ["何か", "pitch", { reading: "なにか" }],
    ]);
    expect(parseYomitanFrequency(json)).toEqual([
      { term: "の", reading: null, rank: 1, usage: null },
      { term: "乃", reading: "の", rank: 1, usage: null },
      { term: "猫", reading: "ねこ", rank: 912, usage: null },
    ]);
  });
});
