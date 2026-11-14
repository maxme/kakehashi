import { describe, expect, it } from "vitest";
import { decodeBinary, encodeBinary } from "./binary";

describe("binary codec", () => {
  it.each([
    null,
    true,
    false,
    0,
    -1,
    123456789,
    -987654321,
    0.5,
    -3.25,
    1e300,
    "",
    "猫 cat ねこ",
    [],
    [1, [2, ["3"]], null],
    { a: 1, b: "x", c: [true, false], d: { e: null } },
  ])("round-trips %j", (value) => {
    expect(decodeBinary(encodeBinary(value))).toEqual(value);
  });

  it("stores a repeated string once", () => {
    const long = "a rather long gloss that repeats".repeat(3);
    const once = encodeBinary([long]).byteLength;
    const many = encodeBinary(Array(100).fill(long)).byteLength;
    expect(many - once).toBeLessThan(100 * 4);
  });

  it("drops undefined object keys like JSON does", () => {
    expect(decodeBinary(encodeBinary({ a: 1, b: undefined }))).toEqual({ a: 1 });
  });
});
