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

  it("does not give the kanji's reading to its okurigana (言い方 / いいかた: 言 is い)", () => {
    expect(furiganaSegments("言い方", "いいかた")).toEqual([
      { text: "言", reading: "い" },
      { text: "い" },
      { text: "方", reading: "かた" },
    ]);
  });

  it("gives up when the reading does not match the written word", () => {
    expect(furiganaSegments("食べる", "のむ")).toBeNull();
  });

  it("gives each kanji of a run its own reading when the readings are known", () => {
    const readings: Record<string, string[]> = {
      手: ["て", "シュ", "ズ"],
      招: ["まね.く", "ショウ"],
    };
    const readingsOf = (c: string) => readings[c] ?? [];
    expect(furiganaSegments("手招く", "てまねく", readingsOf)).toEqual([
      { text: "手", reading: "て" },
      { text: "招", reading: "まね" },
      { text: "く" },
    ]);
  });

  it("keeps a run together when its readings do not split the reading", () => {
    expect(furiganaSegments("手招く", "てまねく", () => [])).toEqual([
      { text: "手招", reading: "てまね" },
      { text: "く" },
    ]);
  });

  it("reads a kanji with rendaku in a compound (半端 is はんぱ, 端 gives ぱ)", () => {
    const readings: Record<string, string[]> = {
      中: ["チュウ", "なか", "うち", "あた.る"],
      途: ["ト", "みち"],
      半: ["ハン", "なか.ば"],
      端: ["タン", "はし", "は", "はた", "-ばた", "はな"],
    };
    const readingsOf = (c: string) => readings[c] ?? [];
    expect(furiganaSegments("中途半端", "ちゅうとはんぱ", readingsOf)).toEqual([
      { text: "中", reading: "ちゅう" },
      { text: "途", reading: "と" },
      { text: "半", reading: "はん" },
      { text: "端", reading: "ぱ" },
    ]);
  });
});
