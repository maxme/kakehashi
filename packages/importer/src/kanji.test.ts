import { readFile } from "node:fs/promises";
import { flattenComponents } from "@kakehashi/core";
import { describe, expect, it } from "vitest";
import { parseKanjidic } from "./kanjidic";
import { parseKanjiVg, strokesToSvg } from "./kanjivg";

async function* file(name: string) {
  yield await readFile(new URL(`../fixtures/${name}`, import.meta.url), "utf8");
}
async function all<T>(it: AsyncIterable<T>): Promise<T[]> {
  const out: T[] = [];
  for await (const x of it) out.push(x);
  return out;
}

describe("parseKanjidic", () => {
  it("reads readings, EN/FR meanings and metadata", async () => {
    const chars = await all(parseKanjidic(file("kanjidic2-sample.xml")));
    expect(chars.map((c) => c.literal).sort()).toEqual(["丂", "猫", "田"].sort());
    expect(chars.find((c) => c.literal === "猫")).toEqual({
      literal: "猫",
      strokeCount: 11,
      grade: 8,
      jlpt: 2,
      frequency: 1702,
      radical: 94,
      onReadings: ["ビョウ"],
      kunReadings: ["ねこ"],
      nanori: [],
      meaningsEn: ["cat"],
      meaningsFr: ["chat"],
    });
  });
});

describe("parseKanjiVg", () => {
  it("keeps base forms only, with strokes in order and a component tree", async () => {
    const chars = await all(parseKanjiVg(file("kanjivg-sample.xml")));
    expect(chars.map((c) => c.literal)).toEqual(["猫", "田"]);
    const neko = chars[0];
    expect(neko?.strokes).toHaveLength(11);
    expect(neko?.tree).toMatchObject({
      element: "猫",
      children: [
        { element: "⺨", original: "犬", position: "left", children: [] },
        {
          element: "苗",
          position: "right",
          children: [
            { element: "艹", original: "艸", position: "top" },
            { element: "田", position: "bottom" },
          ],
        },
      ],
    });
  });

  it("flattens components, including originals of variant forms", async () => {
    const [neko] = await all(parseKanjiVg(file("kanjivg-sample.xml")));
    if (!neko) throw new Error("fixture has no kanji");
    expect(flattenComponents(neko.tree).sort()).toEqual(
      ["⺨", "犬", "苗", "艹", "艸", "田"].sort(),
    );
  });

  it("renders one path per stroke", () => {
    expect(strokesToSvg(["M1,1", "M2,2"])).toMatch(
      /viewBox="0 0 109 109".*<path d="M1,1"\/><path d="M2,2"\/>/,
    );
  });
});
