import { describe, expect, it } from "vitest";
import { parseFuriganaLine } from "./load-furigana";

describe("parseFuriganaLine", () => {
  it("splits a word into kanji groups with their reading and keeps okurigana plain", () => {
    expect(parseFuriganaLine("何があっても|なにがあっても|0:なに")).toEqual({
      kanji: "何があっても",
      reading: "なにがあっても",
      segments: [{ text: "何", reading: "なに" }, { text: "があっても" }],
    });
  });

  it("gives one reading to a group of kanji with a range", () => {
    expect(parseFuriganaLine("大人|おとな|0-1:おとな")).toEqual({
      kanji: "大人",
      reading: "おとな",
      segments: [{ text: "大人", reading: "おとな" }],
    });
  });

  it("gives each kanji of a compound its own reading", () => {
    expect(parseFuriganaLine("中途半端|ちゅうとはんぱ|0:ちゅう;1:と;2:はん;3:ぱ")).toEqual({
      kanji: "中途半端",
      reading: "ちゅうとはんぱ",
      segments: [
        { text: "中", reading: "ちゅう" },
        { text: "途", reading: "と" },
        { text: "半", reading: "はん" },
        { text: "端", reading: "ぱ" },
      ],
    });
  });

  it("rejects lines it cannot read", () => {
    expect(parseFuriganaLine("猫|ねこ")).toBeNull();
    expect(parseFuriganaLine("猫|ねこ|5:ねこ")).toBeNull();
  });
});
