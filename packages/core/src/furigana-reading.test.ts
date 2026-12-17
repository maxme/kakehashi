import { describe, expect, it } from "vitest";
import { kanjiReadingInWord } from "./furigana-reading";

// 花火 (はなび): JmdictFurigana splits it into 花 はな and 火 び.
const hanabi = [
  { text: "花", reading: "はな" },
  { text: "火", reading: "び" },
];

describe("kanjiReadingInWord", () => {
  it("gives the kun reading the word uses: 花 in 花火 reads はな, not か", () => {
    expect(kanjiReadingInWord("花", hanabi)).toBe("はな");
    expect(kanjiReadingInWord("火", hanabi)).toBe("び");
  });

  it("gives hiragana even when the furigana is katakana", () => {
    expect(kanjiReadingInWord("花", [{ text: "花", reading: "ハナ" }])).toBe("はな");
  });

  it("is null when the kanji is not split out, or there is no furigana", () => {
    expect(kanjiReadingInWord("花", [{ text: "花火", reading: "はなび" }])).toBeNull();
    expect(kanjiReadingInWord("猫", hanabi)).toBeNull();
    expect(kanjiReadingInWord("花", null)).toBeNull();
    expect(kanjiReadingInWord("花", undefined)).toBeNull();
  });
});
