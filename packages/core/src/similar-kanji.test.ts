import { describe, expect, it } from "vitest";
import { findSimilarKanji, flattenPath, glyphDistance, sampleGlyph } from "./similar-kanji";

const HORIZONTAL = "M10 50 L100 50";
const VERTICAL = "M50 10 L50 100";
const ARC = "M10 100 C10 40 40 10 100 10";

describe("flattenPath", () => {
  it("reads absolute line commands", () => {
    expect(flattenPath("M0 0 L10 0")).toEqual([
      [0, 0],
      [10, 0],
    ]);
  });

  it("reads relative commands from the current point", () => {
    expect(flattenPath("m10 10 l5 0")).toEqual([
      [10, 10],
      [15, 10],
    ]);
  });

  it("ends a curve at its end point", () => {
    const points = flattenPath("M0 0 C0 10 10 10 10 0");
    expect(points[points.length - 1]).toEqual([10, 0]);
  });

  it("handles numbers written without separators, as KanjiVG does", () => {
    expect(flattenPath("M.5.5l1.5.5")).toEqual([
      [0.5, 0.5],
      [2, 1],
    ]);
  });
});

describe("glyphDistance", () => {
  it("is zero for identical strokes", () => {
    const a = sampleGlyph("a", [HORIZONTAL]);
    expect(glyphDistance(a, sampleGlyph("b", [HORIZONTAL]))).toBeCloseTo(0);
  });

  it("ignores the drawing direction of a stroke", () => {
    const a = sampleGlyph("a", [HORIZONTAL]);
    expect(glyphDistance(a, sampleGlyph("b", ["M100 50 L10 50"]))).toBeCloseTo(0);
  });

  it("is large for strokes in different places", () => {
    const a = sampleGlyph("a", [HORIZONTAL]);
    expect(glyphDistance(a, sampleGlyph("b", [VERTICAL]))).toBeGreaterThan(30);
  });
});

describe("findSimilarKanji", () => {
  const pool = [
    sampleGlyph("A", [HORIZONTAL, VERTICAL]),
    sampleGlyph("B", [HORIZONTAL, VERTICAL]),
    sampleGlyph("C", [VERTICAL, HORIZONTAL]),
    sampleGlyph("D", [HORIZONTAL]),
  ];

  it("returns the closest kanji with the same stroke count, without the target", () => {
    const target = sampleGlyph("A", [HORIZONTAL, VERTICAL]);
    expect(findSimilarKanji(target, pool)).toEqual(["B"]);
  });

  it("skips kanji whose stroke count differs", () => {
    const target = sampleGlyph("X", [HORIZONTAL, VERTICAL, ARC]);
    expect(findSimilarKanji(target, pool)).toEqual([]);
  });

  it("drops kanji beyond the distance limit", () => {
    const target = sampleGlyph("X", [ARC, HORIZONTAL]);
    expect(findSimilarKanji(target, pool, 8, 1)).toEqual([]);
  });
});
