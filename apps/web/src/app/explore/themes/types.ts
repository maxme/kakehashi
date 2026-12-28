import type { Register } from "../slang/argot-data";

/** A word in one language: its meaning, a note, and an example sentence with its translation. */
export type ThemeText = {
  /** Short meaning, shown in bold under the word. */
  meaning: string;
  /** One or two sentences on use or origin. Only facts that are certain. */
  note: string;
  /** The Japanese sentence, then its translation in this language. */
  example: string[];
};

export type ThemeWord = {
  /** The word as written: kanji, kana or katakana. */
  word: string;
  /** Its reading in hiragana (the long vowel mark ー is kept). */
  reading: string;
  /** The Japanese example sentence with each kanji replaced by its hiragana reading. Every kana is copied as written. */
  exampleReading: string;
  /** The id of the chapter the word belongs to. */
  chapter: number;
  registers?: Register[];
  fr: ThemeText;
  en: ThemeText;
};

export type ThemeChapter = {
  id: number;
  title: { fr: string; en: string };
  intro: { fr: string; en: string };
};

/** A theme of the Explorer section: a page of words, read like a book. */
export type Theme = {
  /** The part of the address: /explore/<slug>. English, lower case, hyphens. */
  slug: string;
  /** The Japanese heading of the page, e.g. 挨拶. */
  heading: string;
  title: { fr: string; en: string };
  description: { fr: string; en: string };
  intro: { fr: string; en: string };
  chapters: readonly ThemeChapter[];
  /** The chapter ids shown on each page of the list. */
  pages: readonly (readonly number[])[];
  words: readonly ThemeWord[];
};
