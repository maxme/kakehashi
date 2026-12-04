import { glossSuggestionWord, suggestionPrefix } from "@kakehashi/core";
import { and, asc, eq, like, or, sql } from "drizzle-orm";
import type { Db } from "./index";
import { entries, entryKanji, entryReadings, glosses } from "./schema";
import { type Headword, headwords } from "./user-data";

/** Escapes the LIKE wildcards of user input, so that "%" and "_" are plain characters. */
const likeEscape = (text: string) => text.replace(/[\\%_]/g, "\\$&");

/**
 * The words to suggest while typing `q`: those whose reading or kanji starts with what was typed
 * (romaji is read as kana) and, when there are none, those with a gloss in `lang` that starts with
 * the Latin word typed ("house", "chat").
 */
export async function suggestWords(db: Db, q: string, lang: "en" | "fr"): Promise<Headword[]> {
  const prefix = suggestionPrefix(q);
  const found = prefix ? await suggestHeadwords(db, prefix) : [];
  if (found.length > 0) return found;
  const word = glossSuggestionWord(q);
  return word ? suggestGlossHeadwords(db, word, lang) : [];
}

/**
 * Words whose kanji (for a prefix with kanji) or reading (kana) starts with the prefix, the most
 * common first. Used while typing, so it is cheap and shows no results list.
 */
export async function suggestHeadwords(db: Db, prefix: string, limit = 8): Promise<Headword[]> {
  if (!prefix) return [];
  const pattern = `${likeEscape(prefix)}%`;
  const hasKanji = /\p{Script=Han}/u.test(prefix);
  const rows = hasKanji
    ? await db
        .selectDistinct({ id: entries.id, rank: entries.rank })
        .from(entries)
        .innerJoin(entryKanji, eq(entryKanji.entryId, entries.id))
        .where(like(entryKanji.text, pattern))
        .orderBy(asc(entries.rank), asc(entries.id))
        .limit(limit)
    : await db
        .selectDistinct({ id: entries.id, rank: entries.rank })
        .from(entries)
        .innerJoin(entryReadings, eq(entryReadings.entryId, entries.id))
        .where(like(entryReadings.hiragana, pattern))
        .orderBy(asc(entries.rank), asc(entries.id))
        .limit(limit);
  return withHeadwords(db, rows);
}

/**
 * Words with a gloss in `lang` that starts with the Latin word typed, or has it after a space
 * ("petit chat"), the most common first. Used when no Japanese reading or kanji matches. Unlike the
 * static dictionary, the match is on the text as written (no stemming, no accents removed).
 */
export async function suggestGlossHeadwords(
  db: Db,
  word: string,
  lang: "en" | "fr",
  limit = 8,
): Promise<Headword[]> {
  if (!word) return [];
  const escaped = likeEscape(word);
  const text = sql`lower(${glosses.text})`;
  const rows = await db
    .selectDistinct({ id: entries.id, rank: entries.rank })
    .from(entries)
    .innerJoin(glosses, eq(glosses.entryId, entries.id))
    .where(and(eq(glosses.lang, lang), or(like(text, `${escaped}%`), like(text, `% ${escaped}%`))))
    .orderBy(asc(entries.rank), asc(entries.id))
    .limit(limit);
  return withHeadwords(db, rows);
}

async function withHeadwords(db: Db, rows: { id: number }[]): Promise<Headword[]> {
  const words = await headwords(
    db,
    rows.map((r) => r.id),
  );
  return rows.flatMap((r) => {
    const word = words.get(r.id);
    return word ? [word] : [];
  });
}
