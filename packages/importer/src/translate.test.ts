import { describe, expect, it } from "vitest";
import { type Candidate, estimateCost, MODEL, parseResponse, requestParams } from "./translate";

const entries: Candidate[] = [
  {
    id: 1,
    headword: "土手",
    reading: "どて",
    senses: [{ partsOfSpeech: ["n"], glosses: ["bank", "embankment"] }],
    hash: "h1",
  },
  {
    id: 2,
    headword: "どうぞ",
    reading: "どうぞ",
    senses: [
      { partsOfSpeech: ["adv"], glosses: ["please"] },
      { partsOfSpeech: ["adv"], glosses: ["here you are"] },
    ],
    hash: "h2",
  },
];

describe("requestParams", () => {
  it("sends the word, its reading and the English senses, with a JSON output schema", () => {
    const params = requestParams(entries);
    expect(params.model).toBe(MODEL);
    expect(params.output_config?.format?.type).toBe("json_schema");
    expect(JSON.parse(params.messages[0]?.content as string)).toEqual([
      { id: 1, word: "土手 (どて)", senses: [{ pos: ["n"], glosses: ["bank", "embankment"] }] },
      {
        id: 2,
        word: "どうぞ",
        senses: [
          { pos: ["adv"], glosses: ["please"] },
          { pos: ["adv"], glosses: ["here you are"] },
        ],
      },
    ]);
  });
});

describe("parseResponse", () => {
  it("keeps entries with one non-empty gloss list per English sense", () => {
    const text = JSON.stringify({
      entries: [
        { id: 1, senses: [["berge", " talus "]] },
        { id: 2, senses: [["s'il vous plaît"], ["voici", ""]] },
      ],
    });
    expect(parseResponse(text, entries)).toEqual({
      translations: [
        { entryId: 1, sourceHash: "h1", senses: [["berge", "talus"]] },
        { entryId: 2, sourceHash: "h2", senses: [["s'il vous plaît"], ["voici"]] },
      ],
      rejected: [],
    });
  });

  it("rejects entries with the wrong number of senses, empty senses or unknown ids", () => {
    const text = JSON.stringify({
      entries: [
        { id: 1, senses: [["berge"], ["banque"]] },
        { id: 2, senses: [["s'il vous plaît"], []] },
        { id: 99, senses: [["?"]] },
      ],
    });
    expect(parseResponse(text, entries)).toEqual({ translations: [], rejected: [1, 2] });
  });

  it("rejects everything when the response does not match the schema", () => {
    expect(parseResponse('{"items": []}', entries).rejected).toEqual([1, 2]);
  });
});

describe("estimateCost", () => {
  it("halves the cost with the Batch API", () => {
    expect(estimateCost(entries, true)).toBeCloseTo(estimateCost(entries, false) / 2);
  });
});
