import { describe, expect, it } from "vitest";
import { distinctExamples } from "./examples";

describe("distinctExamples", () => {
  it("keeps one example per English or French translation, in order", () => {
    const rows = [
      { ja: "雨は止んだ。", en: "It has stopped raining.", fr: "Il s'est arrêté de pleuvoir." },
      { ja: "雨が止んだ。", en: "It has stopped raining.", fr: "Il s'est arrêté de pleuvoir." },
      { ja: "雨が降っている。", en: "It is raining.", fr: "Il pleut." },
      { ja: "雨だ。", en: "It is raining!", fr: "Il pleut." },
    ];
    expect(distinctExamples(rows, 10).map((r) => r.ja)).toEqual([
      "雨は止んだ。",
      "雨が降っている。",
    ]);
  });

  it("stops at the limit and keeps examples without translation", () => {
    const rows = [
      { ja: "a", en: null, fr: null },
      { ja: "b", en: null, fr: null },
      { ja: "c", en: "c", fr: null },
    ];
    expect(distinctExamples(rows, 2).map((r) => r.ja)).toEqual(["a", "b"]);
  });
});
