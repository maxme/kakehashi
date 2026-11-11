import { describe, expect, it } from "vitest";
import { type Candidate, chatRequest, parseResponse } from "./translate";

const entries: Candidate[] = [
  {
    id: 1,
    headword: "土手",
    reading: "どて",
    senses: [{ partsOfSpeech: ["n"], misc: [], info: null, glosses: ["bank", "embankment"] }],
    hash: "h1",
    example: { ja: "土手を歩く。", en: "I walk along the bank." },
  },
  {
    id: 2,
    headword: "どうぞ",
    reading: "どうぞ",
    senses: [
      { partsOfSpeech: ["adv"], misc: ["uk"], info: null, glosses: ["please"] },
      {
        partsOfSpeech: ["adv"],
        misc: ["pol"],
        info: "when handing something to someone",
        glosses: ["here you are"],
      },
    ],
    hash: "h2",
  },
];

describe("chatRequest", () => {
  it("sends the word, its senses with part of speech and notes, and an example", () => {
    const body = chatRequest("some-model", entries);
    expect(body).toMatchObject({ model: "some-model", stream: false, temperature: 0 });
    expect(body.response_format.json_schema.schema.type).toBe("object");
    expect(JSON.parse(body.messages[1]?.content ?? "")).toEqual([
      {
        id: 1,
        word: "土手 (どて)",
        senses: [{ pos: "noun", glosses: ["bank", "embankment"] }],
        example: { ja: "土手を歩く。", en: "I walk along the bank." },
      },
      {
        id: 2,
        word: "どうぞ",
        senses: [
          // "uk" (usually kana) is not a usage note worth sending.
          { pos: "adverb", glosses: ["please"] },
          {
            pos: "adverb",
            glosses: ["here you are"],
            notes: "polite; when handing something to someone",
          },
        ],
      },
    ]);
  });
});

describe("parseResponse", () => {
  it("keeps entries with one non-empty gloss list per English sense", () => {
    const text = JSON.stringify({
      entries: [
        { id: 1, senses: [["berge", " talus ", "berge"]] },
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

  it("ignores reasoning blocks and code fences around the JSON", () => {
    const json = JSON.stringify({ entries: [{ id: 1, senses: [["berge"]] }] });
    const text = `<think>bank = berge</think>\n\`\`\`json\n${json}\n\`\`\``;
    expect(parseResponse(text, entries).translations).toHaveLength(1);
  });

  it("rejects everything when the response is not valid JSON or does not match", () => {
    expect(parseResponse('{"items": []}', entries).rejected).toEqual([1, 2]);
    expect(parseResponse("not json", entries).rejected).toEqual([1, 2]);
  });
});
