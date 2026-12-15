import { describe, expect, it } from "vitest";
import { pickSearchExamples, SEARCH_EXAMPLES } from "./search-examples";

const noRandom = () => 0;

describe("pickSearchExamples", () => {
  it("never picks two examples of the same kind", () => {
    for (let seed = 1; seed <= 50; seed++) {
      let state = seed;
      const random = () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
      };
      const notes = pickSearchExamples("fr", 8, random).map((e) => e.note);
      expect(new Set(notes).size).toBe(notes.length);
    }
  });

  it("returns the requested number of examples", () => {
    expect(pickSearchExamples("fr", 8)).toHaveLength(8);
    expect(pickSearchExamples("fr", 3)).toHaveLength(3);
  });

  it("leaves out the French-word examples in English", () => {
    for (let i = 0; i < 20; i++) {
      expect(pickSearchExamples("en", 8).some((e) => e.note === "french")).toBe(false);
    }
  });

  it("leaves out the English-word examples in French", () => {
    for (let i = 0; i < 20; i++) {
      expect(pickSearchExamples("fr", 8).some((e) => e.note === "english")).toBe(false);
    }
  });

  it("keeps the French-word examples in French", () => {
    expect(pickSearchExamples("fr", 99, noRandom).map((e) => e.note)).toContain("french");
  });

  it("picks from the pool, one per kind, when asked for more than there are kinds", () => {
    const picks = pickSearchExamples("en", 99, noRandom);
    expect(picks.length).toBe(new Set(SEARCH_EXAMPLES.map((e) => e.note)).size - 1);
    for (const e of picks) expect(SEARCH_EXAMPLES).toContain(e);
  });
});
