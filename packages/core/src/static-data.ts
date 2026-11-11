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
  kanji: { text: string; info: string[] }[];
  readings: StaticReading[];
  /** Senses per language; an entry may have no French senses. */
  senses: Record<Lang, StaticSense[]>;
  /** Example sentences (Tatoeba), best first. */
  sentences: StaticSentence[];
}

export interface StaticSentence {
  id: number;
  ja: string;
  en: string | null;
  fr: string | null;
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

/** Shape of data/dictionary.json: entries in compact form, ordered by id. */
export interface DictionaryFile {
  version: 2;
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
export type CompactSentence = [id: number, ja: string, en: string | null, fr: string | null];
export type CompactEntry = [
  id: number,
  rank: number,
  kanji: [text: string, info: string[]][],
  readings: CompactReading[],
  senses: [en: CompactSense[], fr: CompactSense[]],
  sentences: CompactSentence[],
];

const compactSense = (s: StaticSense): CompactSense => [
  s.partsOfSpeech,
  s.glosses,
  s.misc,
  s.fields,
  s.info,
  s.machineModel,
];

export function encodeEntry(e: StaticEntry): CompactEntry {
  return [
    e.id,
    e.rank,
    e.kanji.map((k) => [k.text, k.info]),
    e.readings.map((r) => [r.text, r.hiragana, r.romaji, r.loose, r.noKanji ? 1 : 0, r.restrictTo]),
    [e.senses.en.map(compactSense), e.senses.fr.map(compactSense)],
    e.sentences.map((s) => [s.id, s.ja, s.en, s.fr]),
  ];
}

export function decodeEntry([
  id,
  rank,
  kanji,
  readings,
  senses,
  sentences,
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
    sentences: sentences.map(([id, ja, en, fr]) => ({ id, ja, en, fr })),
  };
}
