import { describe, expect, it } from "vitest";
import { kanjiQueryLiterals } from "./kanji-query";

describe("kanjiQueryLiterals", () => {
  it.each(["猫 #kanji", "猫#kanji", "  猫  #KANJI  "])("reads %j as the kanji 猫", (input) => {
    expect(kanjiQueryLiterals(input)).toEqual(["猫"]);
  });

  it("reads each kanji of the list, in order, once", () => {
    expect(kanjiQueryLiterals("梅香 #kanji")).toEqual(["梅", "香"]);
    expect(kanjiQueryLiterals("猫猫 #kanji")).toEqual(["猫"]);
  });

  it("is null for ordinary queries", () => {
    expect(kanjiQueryLiterals("neko")).toBeNull();
    expect(kanjiQueryLiterals("猫")).toBeNull();
    expect(kanjiQueryLiterals("ね #kanji")).toBeNull();
    expect(kanjiQueryLiterals("猫 neko #kanji")).toBeNull();
  });
});
