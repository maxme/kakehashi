import { describe, expect, it } from "vitest";
import { matchesFilters, parseFilters } from "./filters";

describe("parseFilters", () => {
  it.each([
    ["neko #exp", "neko", ["expression"]],
    ["#Noun neko", "neko", ["noun"]],
    ["#verb #adj", "", ["verb", "adj"]],
    ["hello #exp #exp", "hello", ["expression"]],
    ["猫#noun", "猫", ["noun"]],
  ])("reads %j as text %j with filters %j", (input, text, filters) => {
    expect(parseFilters(input)).toEqual({ text, filters });
  });

  it("no longer knows #expression, which stays in the text", () => {
    expect(parseFilters("neko #expression")).toEqual({ text: "neko #expression", filters: [] });
  });

  it("keeps unknown hashtags and #kanji in the text", () => {
    expect(parseFilters("猫 #kanji")).toEqual({ text: "猫 #kanji", filters: [] });
    expect(parseFilters("neko #inconnu")).toEqual({ text: "neko #inconnu", filters: [] });
  });
});

describe("matchesFilters", () => {
  it.each([
    ["expression", ["exp"]],
    ["noun", ["n"]],
    ["noun", ["n-adv"]],
    ["verb", ["v1"]],
    ["verb", ["v5k"]],
    ["verb", ["vs-i"]],
    ["adj", ["adj-i"]],
    ["adj", ["adj-na"]],
    ["adv", ["adv"]],
    ["adv", ["adv-to"]],
  ] as const)("#%s accepts the tag %j", (name, tags) => {
    expect(matchesFilters([name], [...tags])).toBe(true);
  });

  it("rejects other parts of speech", () => {
    expect(matchesFilters(["expression"], ["n"])).toBe(false);
    expect(matchesFilters(["noun"], ["adj-na"])).toBe(false);
    expect(matchesFilters(["verb"], ["n"])).toBe(false);
    expect(matchesFilters(["adv"], ["adv-to-x"])).toBe(false);
  });

  it("requires every filter, and no filter accepts everything", () => {
    expect(matchesFilters(["noun", "verb"], ["n", "v1"])).toBe(true);
    expect(matchesFilters(["noun", "verb"], ["n"])).toBe(false);
    expect(matchesFilters([], [])).toBe(true);
  });
});

describe("the idiom filter reads misc tags", () => {
  it("needs an idiomatic sense (misc id) and a phrase (part of speech exp)", () => {
    expect(matchesFilters(["idiom"], ["exp"], ["id"])).toBe(true);
    expect(matchesFilters(["idiom"], [], ["id"])).toBe(false);
    expect(matchesFilters(["idiom"], ["exp"], [])).toBe(false);
  });
});

describe("the yoji filter reads misc tags", () => {
  it("accepts the misc tag yoji, not a part of speech", () => {
    expect(matchesFilters(["yoji"], [], ["yoji"])).toBe(true);
    expect(matchesFilters(["yoji"], ["yoji"], [])).toBe(false);
  });
});

describe("the proverb filter reads misc tags", () => {
  it("parses #proverb and accepts the misc tag proverb, not the idiom filter", () => {
    expect(parseFilters("蛙の子は蛙 #proverb")).toEqual({
      text: "蛙の子は蛙",
      filters: ["proverb"],
    });
    expect(matchesFilters(["proverb"], ["exp"], ["proverb"])).toBe(true);
    expect(matchesFilters(["proverb"], ["exp"], ["id"])).toBe(false);
    expect(matchesFilters(["idiom"], ["exp"], ["proverb"])).toBe(false);
  });
});

describe("the common filter reads the entry rank", () => {
  it("parses #commun and keeps entries whose JMdict priority rank is below 1000", () => {
    expect(parseFilters("neko #commun")).toEqual({ text: "neko", filters: ["common"] });
    expect(parseFilters("#Commun")).toEqual({ text: "", filters: ["common"] });
    expect(matchesFilters(["common"], ["n"], [], 50)).toBe(true);
    expect(matchesFilters(["common"], ["n"], [], 100)).toBe(true);
    expect(matchesFilters(["common"], ["n"], [], 1000)).toBe(false);
  });

  it("combines with a part-of-speech filter", () => {
    expect(matchesFilters(["noun", "common"], ["n"], [], 50)).toBe(true);
    expect(matchesFilters(["noun", "common"], ["n"], [], 1000)).toBe(false);
    expect(matchesFilters(["noun", "common"], ["v1"], [], 50)).toBe(false);
  });
});

describe("the JLPT filters read the entry's level", () => {
  it("parses #jlpt1 to #jlpt5, with digits after the letters", () => {
    expect(parseFilters("neko #jlpt5")).toEqual({ text: "neko", filters: ["jlpt5"] });
    expect(parseFilters("#JLPT1 #jlpt2")).toEqual({ text: "", filters: ["jlpt1", "jlpt2"] });
  });

  it("keeps only the words of that level, and no word without one", () => {
    expect(matchesFilters(["jlpt5"], ["n"], [], 1000, 5)).toBe(true);
    expect(matchesFilters(["jlpt5"], ["n"], [], 1000, 1)).toBe(false);
    expect(matchesFilters(["jlpt5"], ["n"], [], 1000, null)).toBe(false);
    expect(matchesFilters(["jlpt5", "noun"], ["n"], [], 1000, 5)).toBe(true);
    expect(matchesFilters(["jlpt5", "verb"], ["n"], [], 1000, 5)).toBe(false);
  });
});
