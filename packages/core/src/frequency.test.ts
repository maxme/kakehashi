import { describe, expect, it } from "vitest";
import { frequencyLevel } from "./frequency";

describe("frequencyLevel", () => {
  it("gives 5 to the 1,000 most frequent words and 1 to the rarest", () => {
    expect(frequencyLevel(1)).toBe(5);
    expect(frequencyLevel(1000)).toBe(5);
    expect(frequencyLevel(1001)).toBe(4);
    expect(frequencyLevel(3000)).toBe(4);
    expect(frequencyLevel(10000)).toBe(3);
    expect(frequencyLevel(30000)).toBe(2);
    expect(frequencyLevel(30001)).toBe(1);
  });
});
