import { describe, expect, it } from "vitest";
import { kanjiQueryLiteral } from "./kanji-query";

describe("kanjiQueryLiteral", () => {
  it.each(["猫 #kanji", "猫#kanji", "  猫  #KANJI  "])("reads %j as the kanji 猫", (input) => {
    expect(kanjiQueryLiteral(input)).toBe("猫");
  });

  it("is null for ordinary queries", () => {
    expect(kanjiQueryLiteral("neko")).toBeNull();
    expect(kanjiQueryLiteral("猫")).toBeNull();
    expect(kanjiQueryLiteral("猫猫 #kanji")).toBeNull();
    expect(kanjiQueryLiteral("ね #kanji")).toBeNull();
  });
});
