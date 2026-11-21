import type { FuriganaSegment } from "./furigana";
import type { ComponentNode } from "./kanji";

/**
 * The dictionary as static JSON files, produced from Postgres by `pnpm export:static` and read
 * by the static web app. Field names match the database-backed types in @kakehashi/db.
 */

export type Lang = "en" | "fr";

export interface StaticSense {
  partsOfSpeech: string[];
  fields: string[];
  misc: string[];
  info: string | null;
  glosses: string[];
  /** Model that machine-translated this sense from English; null for a human translation. */
  machineModel: string | null;
}

export interface StaticReading {
  text: string;
  /** Hiragana, used for matching. */
  hiragana: string;
  romaji: string;
  /** Forgiving spelling key (looseKana). */
  loose: string;
  noKanji: boolean;
  restrictTo: string[];
}

export interface StaticEntry {
  id: number;
  rank: number;
  /** JLPT level of the word from OpenJLPT's lists: 1 is N1 (the hardest), 5 is N5; null when none. */
  jlpt: number | null;
  kanji: { text: string; info: string[] }[];
  readings: StaticReading[];
  /** Senses per language; an entry may have no French senses. */
  senses: Record<Lang, StaticSense[]>;
  /** Example sentences (Tatoeba), best first. */
  sentences: StaticSentence[];
  /**
   * Readings of the kanji of written words that have several kanji together (手招く), so that
   * each kanji can get its own reading above it. Empty for other words.
   */
  kanjiReadings: [literal: string, readings: string[]][];
  /** Where each kanji group's reading is (JmdictFurigana); null when the word has none. */
  furigana: FuriganaSegment[] | null;
  /** How common the word is per corpus (newspapers, anime, novels); rank 1 is the most common. */
  frequencies: StaticFrequency[];
  /** Expressions written with this word's kanji, most common first (see expressionsByWord). */
  expressions: StaticExpression[];
}

export interface StaticFrequency {
  source: string;
  rank: number;
  usage: number | null;
}

export interface StaticExpression {
  id: number;
  kanji: string | null;
  reading: string;
  gloss: Record<Lang, string | null>;
}

export interface StaticSentence {
  id: number;
  ja: string;
  en: string | null;
  fr: string | null;
  /** Model that machine-translated `fr`; null when it comes from Tatoeba. */
  frModel: string | null;
}

export interface StaticKanjiWord {
  id: number;
  text: string;
  reading: string;
}

export interface StaticKanji {
  literal: string;
  strokeCount: number;
  grade: number | null;
  jlpt: number | null;
  frequency: number | null;
  onReadings: string[];
  kunReadings: string[];
  nanori: string[];
  meanings: Record<Lang, string[]>;
  /** Stroke paths in drawing order (empty when KanjiVG has no data). */
  strokes: string[];
  componentTree: ComponentNode | null;
  /** Components that have their own kanji page. */
  linkedComponents: string[];
  /** Common words written with this kanji. */
  words: StaticKanjiWord[];
}

/**
 * Shape of data/dictionary.json: the entries a search needs (what it matches and what a result
 * shows), in compact form, ordered by id. The rest of each word is in data/details (see below).
 */
export interface DictionaryFile {
  version: 6;
  entries: CompactEntry[];
}

/** Shape of data/kanji.json: a list of kanji. */
export interface KanjiFile {
  version: 1;
  kanji: StaticKanji[];
}

/**
 * Compact form of an entry, written to dictionary.json: arrays instead of objects (the keys
 * would otherwise repeat about 2 million times). `decodeEntry` restores a StaticEntry.
 */
export type CompactSense = [
  partsOfSpeech: string[],
  glosses: string[],
  misc: string[],
  fields: string[],
  info: string | null,
  machineModel: string | null,
];
export type CompactReading = [
  text: string,
  hiragana: string,
  romaji: string,
  loose: string,
  noKanji: 0 | 1,
  restrictTo: string[],
];
export type CompactSentence = [
  id: number,
  ja: string,
  en: string | null,
  fr: string | null,
  frModel?: string | null,
];
export type CompactFrequency = [source: string, rank: number, usage: number | null];
export type CompactExpression = [
  id: number,
  kanji: string | null,
  reading: string,
  en: string | null,
  fr: string | null,
];
export type CompactEntry = [
  id: number,
  rank: number,
  kanji: [text: string, info: string[]][],
  readings: CompactReading[],
  senses: [en: CompactSense[], fr: CompactSense[]],
  frequencies: CompactFrequency[],
  /** JLPT level (see StaticEntry.jlpt); absent in exports made before it existed. */
  jlpt?: number | null,
];

/**
 * The details of a word, shown only on its own page: example sentences, expressions, the
 * furigana split and the readings of its kanji. Stored in data/details, in files of
 * ENTRIES_PER_DETAILS_FILE consecutive entries each (by their position in dictionary.json).
 */
export type CompactDetails = [
  id: number,
  sentences: CompactSentence[],
  expressions: CompactExpression[],
  kanjiReadings: [literal: string, readings: string[]][],
  furigana: [text: string, reading?: string][] | null,
];
export const ENTRIES_PER_DETAILS_FILE = 1000;

const compactSense = (s: StaticSense): CompactSense => [
  s.partsOfSpeech,
  s.glosses,
  s.misc,
  s.fields,
  s.info,
  s.machineModel,
];

/** The part of a word that a search needs. */
export function encodeEntry(e: StaticEntry): CompactEntry {
  return [
    e.id,
    e.rank,
    e.kanji.map((k) => [k.text, k.info]),
    e.readings.map((r) => [r.text, r.hiragana, r.romaji, r.loose, r.noKanji ? 1 : 0, r.restrictTo]),
    [e.senses.en.map(compactSense), e.senses.fr.map(compactSense)],
    e.frequencies.map((f) => [f.source, f.rank, f.usage]),
    e.jlpt,
  ];
}

/** A StaticEntry with the search part only; its details are empty until withDetails. */
export function decodeEntry([
  id,
  rank,
  kanji,
  readings,
  senses,
  frequencies,
  jlpt,
]: CompactEntry): StaticEntry {
  const sense = ([partsOfSpeech, glosses, misc, fields, info, machineModel]: CompactSense) => ({
    partsOfSpeech,
    glosses,
    misc,
    fields,
    info,
    machineModel,
  });
  return {
    id,
    rank,
    jlpt: jlpt ?? null,
    kanji: kanji.map(([text, info]) => ({ text, info })),
    readings: readings.map(([text, hiragana, romaji, loose, noKanji, restrictTo]) => ({
      text,
      hiragana,
      romaji,
      loose,
      noKanji: noKanji === 1,
      restrictTo,
    })),
    senses: { en: senses[0].map(sense), fr: senses[1].map(sense) },
    frequencies: frequencies.map(([source, rank, usage]) => ({ source, rank, usage })),
    sentences: [],
    expressions: [],
    kanjiReadings: [],
    furigana: null,
  };
}

/** The details of a word, in compact form. */
export function encodeDetails(e: StaticEntry): CompactDetails {
  return [
    e.id,
    e.sentences.map((s) => [s.id, s.ja, s.en, s.fr, s.frModel]),
    e.expressions.map((x) => [x.id, x.kanji, x.reading, x.gloss.en, x.gloss.fr]),
    e.kanjiReadings,
    e.furigana?.map((s) => (s.reading === undefined ? [s.text] : [s.text, s.reading])) ?? null,
  ];
}

/** Adds the details of a word to its search part. */
export function withDetails(
  entry: StaticEntry,
  [, sentences, expressions, kanjiReadings, furigana]: CompactDetails,
): StaticEntry {
  return {
    ...entry,
    sentences: sentences.map(([id, ja, en, fr, frModel]) => ({
      id,
      ja,
      en,
      fr,
      frModel: frModel ?? null,
    })),
    expressions: expressions.map(([id, kanji, reading, en, fr]) => ({
      id,
      kanji,
      reading,
      gloss: { en, fr },
    })),
    kanjiReadings,
    furigana:
      furigana?.map(([text, reading]) => (reading === undefined ? { text } : { text, reading })) ??
      null,
  };
}

/**
 * Expressions (JMdict part of speech "exp") written with each word's kanji, the static version
 * of the database query in @kakehashi/db (getEntry). A word's kanji is its first written form;
 * an expression matches when one of its written forms contains that kanji. The word itself is
 * left out; the most common expressions come first.
 */
export function expressionsByWord(
  entries: StaticEntry[],
  limit: number,
): Map<number, StaticExpression[]> {
  const wordsByKanji = new Map<string, number[]>();
  let longest = 0;
  for (const e of entries) {
    const main = e.kanji[0]?.text;
    if (!main) continue;
    longest = Math.max(longest, main.length);
    const list = wordsByKanji.get(main);
    if (list) list.push(e.id);
    else wordsByKanji.set(main, [e.id]);
  }

  const expressions = entries.filter((e) =>
    [...e.senses.en, ...e.senses.fr].some((s) => s.partsOfSpeech.includes("exp")),
  );
  const found = new Map<number, StaticExpression[]>();
  for (const x of expressions) {
    const expression: StaticExpression = {
      id: x.id,
      kanji: x.kanji[0]?.text ?? null,
      reading: x.readings[0]?.text ?? "",
      gloss: { en: firstGloss(x, "en"), fr: firstGloss(x, "fr") },
    };
    const matched = new Set<string>();
    for (const k of x.kanji) {
      for (let start = 0; start < k.text.length; start++) {
        for (let end = start + 1; end <= Math.min(k.text.length, start + longest); end++) {
          matched.add(k.text.slice(start, end));
        }
      }
    }
    for (const substring of matched) {
      for (const wordId of wordsByKanji.get(substring) ?? []) {
        if (wordId === x.id) continue;
        const list = found.get(wordId);
        if (list) list.push(expression);
        else found.set(wordId, [expression]);
      }
    }
  }

  const rankOf = new Map(entries.map((e) => [e.id, e.rank]));
  for (const [wordId, list] of found) {
    list.sort((a, b) => (rankOf.get(a.id) ?? 0) - (rankOf.get(b.id) ?? 0) || a.id - b.id);
    found.set(wordId, list.slice(0, limit));
  }
  return found;
}

/** The first gloss in a language, or the first English one when the language has none. */
function firstGloss(e: StaticEntry, lang: Lang): string | null {
  return e.senses[lang].find((s) => s.glosses.length > 0)?.glosses[0] ?? null;
}
