import { describe, expect, it } from "vitest";
import { looseKana, romajiReadings, romajiToHiragana } from "./kana";

const loose = (romaji: string) => looseKana(romajiToHiragana(romaji));

describe("n before y and doubled n (IME rule)", () => {
  it.each([
    ["shinya", "しにゃ"], // n + ya: ny syllable
    ["shinnya", "しんや"], // nn: ん, then ya
    ["shin'ya", "しんや"],
    ["shinn", "しん"],
    ["shin", "しん"], // a final n is ん
    ["konyaku", "こにゃく"],
    ["onna", "おんな"], // nn before a vowel: ん, then な
    ["konnichi", "こんにち"],
    ["nya", "にゃ"],
  ])("%s → %s", (typed, kana) => {
    expect(romajiToHiragana(typed)).toBe(kana);
    expect(romajiReadings(typed)).toEqual([kana]);
  });
});

describe("rare romaji forms (the same table as Kana.kt)", () => {
  it.each([
    ["thi", "てぃ"],
    ["wi", "うぃ"],
    ["we", "うぇ"],
    ["wu", "う"],
    ["ye", "いぇ"],
    ["je", "じぇ"],
    ["va", "ゔぁ"],
    ["qa", "くぁ"],
    ["tsa", "つぁ"],
    ["kwa", "くぁ"],
    ["fwu", "ふぅ"],
    ["xa", "ぁ"],
    ["li", "ぃ"],
    ["xtu", "っ"],
    ["ltu", "っ"],
    ["xn", "ん"],
    ["kka", "っか"],
    ["nna", "んな"],
  ])("%s → %s", (typed, kana) => {
    expect(romajiToHiragana(typed)).toBe(kana);
  });
});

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
    ["paatelii", "ぱーてぃー"],
    ["paathii", "ぱーてぃー"],
    ["mikaduki", "みかづき"],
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
