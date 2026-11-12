import { describe, expect, it } from "vitest";
import { parseBccwjNewspapers } from "./load-frequency";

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
      { lemma: "雨", reading: "アメ", usage: 0.0068 },
      { lemma: "猫", reading: "ネコ", usage: 0.0012 },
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
  });
});
