import { asc, eq, like } from "drizzle-orm";
import type { Db } from "./index";
import { entries, entryKanji, entryReadings } from "./schema";
import { type Headword, headwords } from "./user-data";

/** Escapes the LIKE wildcards of user input, so that "%" and "_" are plain characters. */
const likePrefix = (prefix: string) => `${prefix.replace(/[\\%_]/g, "\\$&")}%`;

/**
 * Words whose kanji (for a prefix with kanji) or reading (kana) starts with the prefix, the most
 * common first. Used while typing, so it is cheap and shows no results list.
 */
export async function suggestHeadwords(db: Db, prefix: string, limit = 8): Promise<Headword[]> {
  if (!prefix) return [];
  const pattern = likePrefix(prefix);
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
  const words = await headwords(
    db,
    rows.map((r) => r.id),
  );
  return rows.flatMap((r) => {
    const word = words.get(r.id);
    return word ? [word] : [];
  });
}
