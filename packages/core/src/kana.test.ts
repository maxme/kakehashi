import { describe, expect, it } from "vitest";
import { looseKana, romajiToHiragana } from "./kana";

const loose = (romaji: string) => looseKana(romajiToHiragana(romaji));

describe("looseKana", () => {
  it.each([
    ["konichiwa", "こんにちは"],
    ["konnichiwa", "こんにちは"],
    ["dozo", "どうぞ"],
    ["douzo", "どうぞ"],
    ["tokyo", "とうきょう"],
    ["toukyoo", "とうきょう"],
    ["sensee", "せんせい"],
    ["kite", "きって"],
    ["ookii", "おおきい"],
    ["okii", "おおきい"],
    ["kohi", "こーひー"],
    ["arigato", "ありがとう"],
    ["sayonara", "さようなら"],
  ])("%s matches %s", (typed, word) => {
    expect(loose(typed)).toBe(looseKana(word));
  });

  it.each([
    ["kaji", "かんじ"], // ん is only optional before the な row
    ["kami", "かめ"],
    ["hon", "ほ"], // a final ん is never dropped
  ])("%s does not match %s", (typed, word) => {
    expect(loose(typed)).not.toBe(looseKana(word));
  });

  it("conflates words that differ only by a long vowel (accepted trade-off)", () => {
    // おばさん (aunt) and おばあさん (grandmother): exact matches still rank first.
    expect(looseKana("おばさん")).toBe(looseKana("おばあさん"));
  });
});
