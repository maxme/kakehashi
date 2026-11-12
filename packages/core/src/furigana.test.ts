import { describe, expect, it } from "vitest";
import { furiganaSegments } from "./furigana";

describe("furiganaSegments", () => {
  it.each([
    ["何があっても", "なにがあっても", [{ text: "何", reading: "なに" }, { text: "があっても" }]],
    ["食べる", "たべる", [{ text: "食", reading: "た" }, { text: "べる" }]],
    [
      "手を出す",
      "てをだす",
      [
        { text: "手", reading: "て" },
        { text: "を" },
        { text: "出", reading: "だ" },
        { text: "す" },
      ],
    ],
    ["大丈夫", "だいじょうぶ", [{ text: "大丈夫", reading: "だいじょうぶ" }]],
    ["猫", "ねこ", [{ text: "猫", reading: "ねこ" }]],
  ])("splits %s (%s) so each kanji group has its reading", (form, reading, expected) => {
    expect(furiganaSegments(form, reading)).toEqual(expected);
  });

  it("keeps the reading's script (katakana stays katakana)", () => {
    expect(furiganaSegments("猫", "ネコ")).toEqual([{ text: "猫", reading: "ネコ" }]);
  });

  it("gives up when the reading does not match the written word", () => {
    expect(furiganaSegments("食べる", "のむ")).toBeNull();
  });
});
