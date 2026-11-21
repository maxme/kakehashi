import { describe, expect, it } from "vitest";
import {
  buildDictionaryIndex,
  looseKana,
  restoreDictionaryIndex,
  type StaticEntry,
  searchDictionary,
  serializeDictionaryIndex,
} from "./index";

const sense = (glosses: string[], partsOfSpeech: string[] = []) => ({
  partsOfSpeech,
  fields: [],
  misc: [],
  info: null,
  glosses,
  machineModel: null,
});

const reading = (text: string, hiragana: string, romaji: string, loose: string) => ({
  text,
  hiragana,
  romaji,
  loose,
  noKanji: false,
  restrictTo: [],
});

const entries: StaticEntry[] = [
  {
    id: 1467640,
    rank: 1,
    jlpt: null,
    kanji: [{ text: "猫", info: [] }],
    readings: [reading("ねこ", "ねこ", "neko", "neko")],
    senses: {
      en: [sense(["cat (esp. the domestic cat)", "feline"], ["n"])],
      fr: [sense(["chat"], ["n"])],
    },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1358280,
    rank: 5,
    jlpt: null,
    kanji: [{ text: "食べる", info: [] }],
    readings: [reading("たべる", "たべる", "taberu", "taberu")],
    senses: { en: [sense(["to eat"], ["v1"])], fr: [] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1157170,
    rank: 10,
    jlpt: null,
    kanji: [],
    readings: [reading("こんにちは", "こんにちは", "konnichiwa", looseKana("こんにちは"))],
    senses: { en: [sense(["hello", "good day"], ["exp"])], fr: [] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1167670,
    rank: 20,
    jlpt: null,
    kanji: [{ text: "犬", info: [] }],
    readings: [reading("いぬ", "いぬ", "inu", "inu")],
    senses: {
      en: [sense(["dog"], ["n"])],
      fr: [sense(["chien"], ["n"])],
    },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1600001,
    rank: 300,
    jlpt: null,
    kanji: [{ text: "地中海", info: [] }],
    readings: [reading("ちちゅうかい", "ちちゅうかい", "chichuukai", looseKana("ちちゅうかい"))],
    senses: {
      en: [sense(["Mediterranean (sea)"], ["n"])],
      fr: [sense(["Méditerranée"], ["n"])],
    },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1384830,
    rank: 2,
    jlpt: null,
    kanji: [{ text: "切る", info: [] }],
    readings: [reading("きる", "きる", "kiru", "kiru")],
    senses: { en: [sense(["to cut"], ["v5r"])], fr: [] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
  {
    id: 1384860,
    rank: 30,
    jlpt: null,
    kanji: [{ text: "切れる", info: [] }],
    readings: [reading("きれる", "きれる", "kireru", "kireru")],
    senses: { en: [sense(["to be cut", "to run out"], ["v1"])], fr: [] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  },
];

const index = buildDictionaryIndex(entries);

describe("searchDictionary", () => {
  it("finds a word by romaji", () => {
    const { results } = searchDictionary(index, "neko");
    expect(results[0]?.id).toBe(1467640);
    expect(results[0]?.match).toEqual({ kind: "exact" });
    expect(results[0]?.kanji).toEqual(["猫"]);
  });

  it("finds a word by hiragana and by kanji", () => {
    expect(searchDictionary(index, "ねこ").results[0]?.id).toBe(1467640);
    expect(searchDictionary(index, "猫").results[0]?.id).toBe(1467640);
  });

  it("recognises conjugated forms", () => {
    const { results } = searchDictionary(index, "食べなかった");
    expect(results[0]?.id).toBe(1358280);
    expect(results[0]?.match).toEqual({
      kind: "deinflected",
      form: "食べる",
      reasons: expect.arrayContaining(["negative"]),
    });
  });

  it("finds a word by English gloss, ignoring a trailing note", () => {
    const { results } = searchDictionary(index, "cat", { lang: "en" });
    expect(results[0]?.id).toBe(1467640);
    expect(results[0]?.match).toEqual({ kind: "gloss", exact: true });
  });

  it("finds a word by French gloss in the French language", () => {
    const { results } = searchDictionary(index, "chien", { lang: "fr" });
    expect(results[0]?.id).toBe(1167670);
    expect(results[0]?.glossLang).toBe("fr");
  });

  it("falls back to English senses when there is no French", () => {
    const { results } = searchDictionary(index, "neko", { lang: "fr" });
    expect(results[0]?.glossLang).toBe("fr");
    const hello = searchDictionary(index, "konnichiwa", { lang: "fr" }).results[0];
    expect(hello?.glossLang).toBe("en");
    expect(hello?.senses[0]?.glosses).toEqual(["hello", "good day"]);
  });

  it("corrects a spelling mistake in kana", () => {
    const { results } = searchDictionary(index, "konichiwa");
    expect(results[0]?.id).toBe(1157170);
    expect(results[0]?.match).toEqual({ kind: "fuzzy", reading: "こんにちは" });
  });

  it("prefers the reading that needs fewer inflections, even over a more common word", () => {
    // きれた is the past of 切れる; 切る would need two inflections (potential + past).
    const { results } = searchDictionary(index, "kireta");
    expect(results[0]?.id).toBe(1384860);
    expect(results[0]?.match).toEqual({ kind: "deinflected", form: "きれる", reasons: ["past"] });
  });

  it("matches prefixes when nothing matches exactly", () => {
    const { results } = searchDictionary(index, "たべ");
    expect(results[0]?.id).toBe(1358280);
    expect(results[0]?.match).toEqual({ kind: "prefix" });
  });

  it("matches the start of an English word", () => {
    expect(searchDictionary(index, "mediterra", { lang: "en" }).results[0]?.id).toBe(1600001);
    expect(searchDictionary(index, "mediterra", { lang: "fr" }).results[0]?.id).toBe(1600001);
  });

  it("corrects a misspelled English or French word", () => {
    const { results } = searchDictionary(index, "meditera", { lang: "en" });
    expect(results[0]?.id).toBe(1600001);
    expect(results[0]?.match).toEqual({ kind: "fuzzy", reading: "mediterranean" });
    expect(searchDictionary(index, "meditrranee", { lang: "fr" }).results[0]?.id).toBe(1600001);
  });

  it("does not correct a word that is too short to be a typo", () => {
    expect(searchDictionary(index, "cta", { lang: "en" }).results).toEqual([]);
  });

  it("finds English and French words whatever the selected language", () => {
    expect(searchDictionary(index, "chien", { lang: "en" }).results[0]?.id).toBe(1167670);
    expect(searchDictionary(index, "dog", { lang: "fr" }).results[0]?.id).toBe(1167670);
    expect(searchDictionary(index, "chat", { lang: "en" }).results[0]?.id).toBe(1467640);
    expect(searchDictionary(index, "méditerranée", { lang: "en" }).results[0]?.id).toBe(1600001);
  });

  it("returns nothing for an unknown word", () => {
    expect(searchDictionary(index, "zzzz").results).toEqual([]);
  });

  it("respects the limit", () => {
    expect(searchDictionary(index, "a", { limit: 2 }).results.length).toBeLessThanOrEqual(2);
  });
});

describe("hashtag filters", () => {
  it("keeps only entries with the requested part of speech", () => {
    const results = searchDictionary(index, "hello #exp").results;
    expect(results.map((r) => r.id)).toEqual([1157170]);
  });

  it("keeps only verbs among the gloss matches", () => {
    const results = searchDictionary(index, "cut #verb").results;
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every((r) => r.senses.some((s) => s.partsOfSpeech.some((p) => p.startsWith("v")))),
    ).toBe(true);
    expect(searchDictionary(index, "cut #noun").results).toEqual([]);
  });

  it("returns nothing when no entry matches both filters", () => {
    expect(searchDictionary(index, "cat #exp").results).toEqual([]);
  });

  it("keeps only common words, those with a JMdict priority rank", () => {
    const results = searchDictionary(index, "#commun").results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.rank < 1000)).toBe(true);
    expect(searchDictionary(index, "cat #commun").results.map((r) => r.id)).toEqual([1467640]);
  });
});

describe("ordering by frequency", () => {
  const tied = (
    id: number,
    kanji: string,
    frequencies: StaticEntry["frequencies"],
  ): StaticEntry => ({
    id,
    rank: 50,
    jlpt: null,
    kanji: [{ text: kanji, info: [] }],
    readings: [reading(kanji, kanji, kanji, looseKana(kanji))],
    senses: { en: [sense(["quickly"], ["adv"])], fr: [] },
    sentences: [],
    frequencies,
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  });

  it("puts the more frequent word first when JMdict rank is the same", () => {
    const idx = buildDictionaryIndex([
      tied(1, "甲", []),
      tied(2, "乙", [{ source: "anime", rank: 124, usage: null }]),
    ]);
    expect(searchDictionary(idx, "quickly").results.map((r) => r.id)).toEqual([2, 1]);
  });

  it("puts a more frequent word first even when its JMdict rank is worse", () => {
    const idx = buildDictionaryIndex([
      { ...tied(1, "急いで", [{ source: "anime", rank: 1189, usage: null }]), rank: 6 },
      { ...tied(2, "早く", [{ source: "anime", rank: 124, usage: null }]), rank: 50 },
    ]);
    expect(searchDictionary(idx, "quickly").results.map((r) => r.id)).toEqual([2, 1]);
  });

  it("puts a word with a frequency before one without, whatever its JMdict rank", () => {
    const idx = buildDictionaryIndex([
      { ...tied(1, "甲", []), rank: 1 },
      { ...tied(2, "乙", [{ source: "novel", rank: 9000, usage: null }]), rank: 900 },
    ]);
    expect(searchDictionary(idx, "quickly").results.map((r) => r.id)).toEqual([2, 1]);
  });

  it("orders exact reading matches by frequency too", () => {
    const withReading = (
      id: number,
      kanji: string,
      rank: number,
      frequencies: StaticEntry["frequencies"],
    ) => ({
      ...tied(id, kanji, frequencies),
      rank,
      readings: [reading("はやく", "はやく", "hayaku", looseKana("はやく"))],
    });
    const idx = buildDictionaryIndex([
      withReading(1, "端役", 43, [{ source: "anime", rank: 45704, usage: null }]),
      withReading(2, "早く", 50, [{ source: "anime", rank: 124, usage: null }]),
    ]);
    expect(searchDictionary(idx, "hayaku").results.map((r) => r.id)).toEqual([2, 1]);
  });
});

describe("a part-of-speech filter alone", () => {
  it("lists the entries of that part of speech", () => {
    const ids = searchDictionary(index, "#exp").results.map((r) => r.id);
    expect(ids).toEqual([1157170]);
    expect(searchDictionary(index, "#exp").results[0]?.match).toEqual({ kind: "filter" });
  });

  it("lists the most frequent first, entries without a frequency last", () => {
    const withFrequency = buildDictionaryIndex(
      entries.map((e) =>
        e.id === 1167670 ? { ...e, frequencies: [{ source: "anime", rank: 5, usage: null }] } : e,
      ),
    );
    const nouns = searchDictionary(withFrequency, "#noun").results.map((r) => r.id);
    expect(nouns[0]).toBe(1167670);
    expect(nouns).toContain(1467640);
    expect(nouns.indexOf(1467640)).toBeGreaterThan(0);
  });

  it("lists nothing for an empty query", () => {
    expect(searchDictionary(index, "  ").results).toEqual([]);
  });
});

describe("serialised index", () => {
  it("searches the same after being saved and restored", () => {
    const restored = restoreDictionaryIndex(serializeDictionaryIndex(index), entries);
    for (const q of ["neko", "cat", "hello #exp", "ねこ", "konichiwa"]) {
      expect(searchDictionary(restored, q).results.map((r) => r.id)).toEqual(
        searchDictionary(index, q).results.map((r) => r.id),
      );
    }
  });
});

describe("accents in glosses", () => {
  const accented = (id: number, kanji: string, fr: string[]): StaticEntry => ({
    id,
    rank: 1000 + id,
    jlpt: null,
    kanji: [{ text: kanji, info: [] }],
    readings: [reading("かくじつ", "かくじつ", "kakujitsu", looseKana("かくじつ"))],
    senses: { en: [sense(["surely"], ["adv"])], fr: [sense(fr, ["adv"])] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  });
  const accentIndex = buildDictionaryIndex([
    accented(1, "確実", ["sûrement; sans aucun doute"]),
    accented(2, "学校", ["école"]),
    accented(3, "地中海", ["Méditerranée"]),
  ]);

  it("finds a French gloss without its accents", () => {
    expect(searchDictionary(accentIndex, "surement", { lang: "fr" }).results[0]?.id).toBe(1);
    expect(searchDictionary(accentIndex, "ecole", { lang: "fr" }).results[0]?.id).toBe(2);
    expect(searchDictionary(accentIndex, "mediterranee", { lang: "fr" }).results[0]?.id).toBe(3);
  });

  it("finds a French gloss with its accents", () => {
    expect(searchDictionary(accentIndex, "sûrement", { lang: "fr" }).results[0]?.id).toBe(1);
    expect(searchDictionary(accentIndex, "école", { lang: "fr" }).results[0]?.id).toBe(2);
  });

  it("finds a gloss that starts with an unaccented prefix", () => {
    expect(searchDictionary(accentIndex, "sureme", { lang: "fr" }).results[0]?.id).toBe(1);
  });
});

describe("one spelling mistake in a kana query", () => {
  const lazy: StaticEntry = {
    id: 4001,
    rank: 1000,
    jlpt: null,
    kanji: [{ text: "怠け者", info: [] }],
    readings: [reading("なまけもの", "なまけもの", "namakemono", looseKana("なまけもの"))],
    senses: { en: [sense(["lazy person"], ["n"])], fr: [] },
    sentences: [],
    frequencies: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  };
  const typoIndex = buildDictionaryIndex([lazy]);

  it("finds a reading with one character wrong", () => {
    expect(searchDictionary(typoIndex, "まなけもの", { lang: "en" }).results[0]?.id).toBe(4001);
    expect(searchDictionary(typoIndex, "なまけのの", { lang: "en" }).results[0]?.id).toBe(4001);
  });

  it("finds the same word typed in romaji with one letter wrong", () => {
    expect(searchDictionary(typoIndex, "manakemono", { lang: "en" }).results[0]?.id).toBe(4001);
  });

  it("does not change the exact match", () => {
    const { results } = searchDictionary(typoIndex, "なまけもの", { lang: "en" });
    expect(results[0]?.id).toBe(4001);
    expect(results[0]?.match).toEqual({ kind: "exact" });
  });

  it("does not correct a short query", () => {
    expect(searchDictionary(typoIndex, "なけ", { lang: "en" }).results).toEqual([]);
  });
});
