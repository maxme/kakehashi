import { describe, expect, it } from "vitest";
import { pickSearchExamples, SEARCH_EXAMPLES } from "./search-examples";

describe("pickSearchExamples", () => {
  it("returns the requested number of distinct pool entries", () => {
    const picked = pickSearchExamples(SEARCH_EXAMPLES, 8);
    expect(picked).toHaveLength(8);
    expect(new Set(picked).size).toBe(8);
    for (const e of picked) expect(SEARCH_EXAMPLES).toContain(e);
  });

  it("returns the whole pool, shuffled, when asked for more than it holds", () => {
    const picked = pickSearchExamples([1, 2, 3], 10, () => 0);
    expect([...picked].sort()).toEqual([1, 2, 3]);
  });

  it("does not change the pool", () => {
    const pool = [1, 2, 3, 4];
    pickSearchExamples(pool, 4, () => 0.5);
    expect(pool).toEqual([1, 2, 3, 4]);
  });

  it("follows the random source, so a fixed source gives a fixed order", () => {
    expect(pickSearchExamples(["a", "b", "c"], 3, () => 0)).toEqual(["b", "c", "a"]);
  });
});
