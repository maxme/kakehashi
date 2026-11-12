import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { type JmdictEntry, parseJmdict, rankFromPriorities } from "./jmdict";

const FIXTURE = new URL("../fixtures/jmdict-sample.xml", import.meta.url);

/** Feeds the XML in small chunks to exercise entity references split across chunks. */
async function* chunked(text: string, size: number) {
  for (let i = 0; i < text.length; i += size) yield text.slice(i, i + size);
}

async function parse(chunkSize: number): Promise<JmdictEntry[]> {
  const xml = await readFile(FIXTURE, "utf8");
  const entries: JmdictEntry[] = [];
  for await (const e of parseJmdict(chunked(xml, chunkSize))) entries.push(e);
  return entries;
}

describe("parseJmdict", () => {
  it("parses entries with entity tag names, EN/FR glosses and inherited POS", async () => {
    const entries = await parse(1 << 16);
    expect(entries).toHaveLength(22);
    const neko = entries[0];
    expect(neko).toMatchObject({
      id: 1467640,
      kanji: [{ text: "猫", priority: ["ichi1", "news1", "nf10"] }],
      readings: [{ text: "ねこ", noKanji: false }],
    });
    // The German sense is dropped; the French sense inherits "n" from the previous sense.
    expect(neko?.senses).toEqual([
      expect.objectContaining({
        partsOfSpeech: ["n"],
        glosses: [{ lang: "en", text: "cat (esp. the domestic cat)" }],
      }),
      expect.objectContaining({
        partsOfSpeech: ["n"],
        glosses: [
          { lang: "fr", text: "chat" },
          { lang: "fr", text: "chatte" },
        ],
      }),
    ]);
    expect(entries[1]?.kanji[1]?.info).toEqual(["ateji"]);
    expect(entries[4]?.readings[0]?.noKanji).toBe(true);
    expect(entries[4]?.senses[0]?.misc).toEqual(["uk"]);
  });

  it("gives the same result regardless of chunk boundaries", async () => {
    expect(await parse(7)).toEqual(await parse(1 << 16));
  });
});

describe("rankFromPriorities", () => {
  it.each([
    [["news1", "nf04"], 4],
    [["ichi1"], 50],
    [["news2"], 100],
    [[], 1000],
  ])("%j → %d", (priorities, rank) => {
    expect(rankFromPriorities(priorities)).toBe(rank);
  });
});
