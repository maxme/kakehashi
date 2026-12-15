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
