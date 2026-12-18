import { describe, expect, it } from "vitest";
import { isOneTypoAway } from "./typo";

describe("isOneTypoAway", () => {
  it("accepts one replaced, added, removed or swapped character", () => {
    expect(isOneTypoAway("なまけもの", "なまけものの")).toBe(true);
    expect(isOneTypoAway("なまけもの", "なまけもね")).toBe(true);
    expect(isOneTypoAway("まなけもの", "なまけもの")).toBe(true);
    expect(isOneTypoAway("なまけもの", "なまけ")).toBe(false);
  });

  it("ignores identical and short queries", () => {
    expect(isOneTypoAway("なまけもの", "なまけもの")).toBe(false);
    expect(isOneTypoAway("ねこお", "ねこ")).toBe(false);
  });
});
