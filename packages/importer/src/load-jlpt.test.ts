import { describe, expect, it } from "vitest";
import { parseCsvLine, parseJlptVocab } from "./load-jlpt";

describe("parseCsvLine", () => {
  it("splits plain fields", () => {
    expect(parseCsvLine("a,b,,c")).toEqual(["a", "b", "", "c"]);
  });

  it("keeps commas and doubled quotes inside quoted fields", () => {
    expect(parseCsvLine('1,"Ah, oh; ""alas""",N1')).toEqual(["1", 'Ah, oh; "alas"', "N1"]);
  });
});

describe("parseJlptVocab", () => {
  const csv = (rows: string[]) => ["id,word,jmdict_id,example_en", ...rows].join("\n");

  it("maps each JMdict id to its level, 1 being N1", () => {
    const levels = parseJlptVocab(
      new Map([
        [1, csv(['x,嗚呼,1565440,"Ah, alas"'])],
        [5, csv(["y,猫,1467640,"])],
      ]),
    );
    expect(levels.get(1565440)).toBe(1);
    expect(levels.get(1467640)).toBe(5);
    expect(levels.get(42)).toBeUndefined();
  });

  it("keeps the hardest level when a word is listed at several levels", () => {
    const levels = parseJlptVocab(
      new Map([
        [2, csv(["a,相,1400800,"])],
        [1, csv(["b,相,1400800,"])],
        [4, csv(["c,相,1400800,"])],
      ]),
    );
    expect(levels.get(1400800)).toBe(1);
  });

  it("skips rows without a JMdict id", () => {
    const levels = parseJlptVocab(new Map([[3, csv(["a,ねこ,,"])]]));
    expect(levels.size).toBe(0);
  });

  it("refuses a list without the jmdict_id column", () => {
    expect(() => parseJlptVocab(new Map([[1, "id,word\n1,猫"]]))).toThrow(/jmdict_id/);
  });
});
