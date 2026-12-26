import "server-only";
import { type GlossLang, getEntry, getKanji, type SearchSort, searchEntries } from "@kakehashi/db";
import { cacheLife } from "next/cache";
import { db } from "./db";

// Dictionary data only changes when it is re-imported, so results are cached.

export async function search(q: string, lang: GlossLang, sort: SearchSort = "relevance") {
  "use cache";
  cacheLife("hours");
  return searchEntries(db, q, { lang, sort });
}

export async function entry(id: number, lang: GlossLang) {
  "use cache";
  cacheLife("hours");
  return getEntry(db, id, lang);
}

export async function kanji(literal: string) {
  "use cache";
  cacheLife("hours");
  return getKanji(db, literal);
}

/**
 * The dictionary entry of a word: the best-ranked result with its written form or its reading.
 * Katakana words are often listed under the katakana reading, so both forms are tried.
 */
export async function entryIdFor(word: string, reading: string, lang: GlossLang) {
  "use cache";
  cacheLife("hours");
  const forms = [word, reading];
  for (const query of [reading, word]) {
    const { results } = await searchEntries(db, query, { lang, sort: "relevance" });
    const match = results.find((r) =>
      forms.some((f) => r.kanji.includes(f) || r.readings.includes(f)),
    );
    if (match) return match.id;
  }
  return null;
}
