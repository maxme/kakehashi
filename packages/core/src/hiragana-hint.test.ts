import { describe, expect, it } from "vitest";
import { hiraganaHint } from "./hiragana-hint";

describe("hiraganaHint", () => {
  it("shows the hiragana of a romaji word", () => {
    expect(hiraganaHint("neko")).toBe("ねこ");
    expect(hiraganaHint("  nihon ")).toBe("にほん");
    expect(hiraganaHint("tabemasu")).toBe("たべます");
  });

  it("shows nothing when the romaji does not convert fully to kana", () => {
    expect(hiraganaHint("cat")).toBeNull();
    expect(hiraganaHint("xyz")).toBeNull();
    expect(hiraganaHint("")).toBeNull();
  });

  it("shows nothing for kana, kanji, hashtags or words with a gloss", () => {
    expect(hiraganaHint("ねこ")).toBeNull();
    expect(hiraganaHint("猫")).toBeNull();
    expect(hiraganaHint("neko #noun")).toBeNull();
    expect(hiraganaHint("neko cat")).toBeNull();
  });
});
