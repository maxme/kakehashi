import { describe, expect, it } from "vitest";
import { detectScript, isPlausibleRomaji, normalizeQuery, romajiToHiragana } from "./index";

describe("detectScript", () => {
  it.each([
    ["猫", "kanji"],
    ["食べる", "kanji"],
    ["ねこ", "hiragana"],
    ["ネコ", "katakana"],
    ["コーヒーをのむ", "kana"],
    ["neko", "romaji"],
    ["taberu", "romaji"],
    ["kyou", "romaji"],
    ["kitte", "romaji"],
    ["tōkyō", "romaji"],
    ["cat", "latin"],
    ["chat", "latin"],
    ["hello", "latin"],
    ["café", "latin"],
    ["été", "latin"],
    ["JLPT 猫", "mixed"],
  ])("%s → %s", (input, expected) => {
    expect(detectScript(input)).toBe(expected);
  });
});

describe("isPlausibleRomaji", () => {
  it("accepts syllabic n before consonants and apostrophe", () => {
    expect(isPlausibleRomaji("shinbun")).toBe(true);
    expect(isPlausibleRomaji("kan'i")).toBe(true);
  });
  it("rejects strings with stray consonants", () => {
    expect(isPlausibleRomaji("dog")).toBe(false);
    expect(isPlausibleRomaji("")).toBe(false);
  });
});

describe("romajiToHiragana", () => {
  it.each([
    ["taberu", "たべる"],
    ["kyou", "きょう"],
    ["tōkyō", "とうきょう"],
    ["kitte", "きって"],
    ["kan'i", "かんい"],
    ["shin bun", "しんぶん"],
  ])("%s → %s", (input, expected) => {
    expect(romajiToHiragana(input)).toBe(expected);
  });
});

describe("normalizeQuery", () => {
  it("romaji query searches both Japanese reading and glosses", () => {
    expect(normalizeQuery("neko")).toMatchObject({ japanese: ["ねこ"], gloss: "neko" });
  });
  it("katakana query also searches the hiragana reading", () => {
    expect(normalizeQuery("ネコ").japanese).toEqual(["ネコ", "ねこ"]);
  });
  it("english query searches glosses only", () => {
    expect(normalizeQuery(" Cat ")).toMatchObject({ japanese: [], gloss: "cat", script: "latin" });
  });
  it("normalises full-width input", () => {
    expect(normalizeQuery("ｎｅｋｏ").japanese).toEqual(["ねこ"]);
  });
});

describe("dashes in a query", () => {
  it.each([
    ["せ−た−", "せた"],
    ["せ-た-", "せた"],
    ["se−ta−", "せた"],
    ["se-ta-", "せた"],
    ["ネ-コ", "ねこ"],
  ])("reads %j as the reading %j", (input, reading) => {
    expect(normalizeQuery(input).japanese).toContain(reading);
  });

  it("keeps a dash inside an English gloss", () => {
    expect(normalizeQuery("well-known")).toMatchObject({ gloss: "well-known" });
  });

  it.each([
    ["se-ta-", "せえたあ"],
    ["se-ta-", "せた"],
    ["ni-hon", "にほん"],
    ["ni-hon", "にいほん"],
  ])("romaji %j can be the reading %j", (input, reading) => {
    expect(normalizeQuery(input).japanese).toContain(reading);
  });
});
