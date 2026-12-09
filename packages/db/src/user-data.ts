import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "./index";
import type { UserPreferences } from "./schema";
import {
  entries,
  entryFrequencies,
  entryKanji,
  entryReadings,
  glosses,
  listItems,
  lists,
  searchHistory,
  users,
  wordFurigana,
} from "./schema";
import type { GlossLang } from "./search";

/** Name of the list every account starts with; it cannot be deleted. */
export const DEFAULT_LIST_NAME = "Favorites";

export interface ListSummary {
  id: number;
  name: string;
  isDefault: boolean;
  count: number;
}

export interface Headword {
  entryId: number;
  kanji: string | null;
  reading: string;
}

/** The user's lists, creating the default one on first use. */
export async function listsOf(db: Db, userId: string): Promise<ListSummary[]> {
  const [first] = await db
    .select({ id: lists.id })
    .from(lists)
    .where(eq(lists.userId, userId))
    .limit(1);
  if (!first) {
    await db
      .insert(lists)
      .values({ userId, name: DEFAULT_LIST_NAME, isDefault: true })
      .onConflictDoNothing();
  }
  return db
    .select({
      id: lists.id,
      name: lists.name,
      isDefault: lists.isDefault,
      count: sql<number>`count(${listItems.id})::int`,
    })
    .from(lists)
    .leftJoin(listItems, eq(listItems.listId, lists.id))
    .where(eq(lists.userId, userId))
    .groupBy(lists.id)
    .orderBy(desc(lists.isDefault), asc(lists.createdAt));
}

/** A list, if it belongs to the user. */
export async function ownedList(db: Db, userId: string, listId: number) {
  const [list] = await db
    .select()
    .from(lists)
    .where(and(eq(lists.id, listId), eq(lists.userId, userId)))
    .limit(1);
  return list ?? null;
}

export async function createList(db: Db, userId: string, name: string) {
  const [list] = await db.insert(lists).values({ userId, name }).returning();
  return list;
}

/** Deletes a list and its items; the default list is kept. */
export async function deleteList(db: Db, userId: string, listId: number) {
  await db
    .delete(lists)
    .where(and(eq(lists.id, listId), eq(lists.userId, userId), eq(lists.isDefault, false)));
}

/** A word in a list: its headword, badges (commonness, JLPT, frequency), a gloss and its furigana. */
export interface ListWord extends Headword {
  rank: number;
  jlpt: number | null;
  frequency: number | null;
  /** The first gloss in the requested language (English when the word has none in it). */
  gloss: string | null;
  /** Furigana segments of the headword, or null when it has none (kana words). */
  furigana: { text: string; reading?: string }[] | null;
}

/** The dictionary entries in a list, most recently added first, with what a list row shows. */
export async function listEntries(
  db: Db,
  userId: string,
  listId: number,
  lang: GlossLang = "en",
): Promise<ListWord[] | null> {
  if (!(await ownedList(db, userId, listId))) return null;
  const items = await db
    .select({ entryId: listItems.entryId })
    .from(listItems)
    .where(eq(listItems.listId, listId))
    .orderBy(desc(listItems.addedAt));
  const ids = items.flatMap((i) => (i.entryId === null ? [] : [i.entryId]));
  if (ids.length === 0) return [];
  const [heads, levels, frequencies, glossRows, furiganaRows] = await Promise.all([
    headwords(db, ids),
    db
      .select({ id: entries.id, rank: entries.rank, jlpt: entries.jlpt })
      .from(entries)
      .where(inArray(entries.id, ids)),
    db
      .select({ id: entryFrequencies.entryId, rank: sql<number>`min(${entryFrequencies.rank})` })
      .from(entryFrequencies)
      .where(inArray(entryFrequencies.entryId, ids))
      .groupBy(entryFrequencies.entryId),
    db
      .select({
        entryId: glosses.entryId,
        senseId: glosses.senseId,
        lang: glosses.lang,
        text: glosses.text,
        position: glosses.position,
      })
      .from(glosses)
      .where(inArray(glosses.entryId, ids))
      .orderBy(asc(glosses.senseId), asc(glosses.position)),
    db
      .select({
        kanji: wordFurigana.kanji,
        reading: wordFurigana.reading,
        segments: wordFurigana.segments,
      })
      .from(wordFurigana),
  ]);
  const level = new Map(levels.map((r) => [r.id, r]));
  const frequency = new Map(frequencies.map((r) => [r.id, Number(r.rank)]));
  const furigana = new Map(
    furiganaRows.map((r) => [`${r.kanji}\n${r.reading}`, r.segments as ListWord["furigana"]]),
  );
  return ids.flatMap((id) => {
    const head = heads.get(id);
    if (!head) return [];
    const own = glossRows.filter((g) => g.entryId === id);
    const pick = (l: GlossLang) => own.find((g) => g.lang === l && g.text !== null)?.text ?? null;
    const shown = pick(lang) ?? (lang === "en" ? null : pick("en"));
    const lv = level.get(id);
    const withKanji = head.kanji !== null;
    return [
      {
        ...head,
        rank: lv?.rank ?? 1000,
        jlpt: lv?.jlpt ?? null,
        frequency: frequency.get(id) ?? null,
        gloss: shown,
        furigana: withKanji ? (furigana.get(`${head.kanji}\n${head.reading}`) ?? null) : null,
      },
    ];
  });
}

export async function addToList(db: Db, userId: string, listId: number, entryId: number) {
  if (!(await ownedList(db, userId, listId))) return false;
  await db.insert(listItems).values({ listId, entryId }).onConflictDoNothing();
  return true;
}

export async function removeFromList(db: Db, userId: string, listId: number, entryId: number) {
  if (!(await ownedList(db, userId, listId))) return false;
  await db
    .delete(listItems)
    .where(and(eq(listItems.listId, listId), eq(listItems.entryId, entryId)));
  return true;
}

/** Ids of the user's lists that contain an entry. */
export async function listsContaining(db: Db, userId: string, entryId: number) {
  const rows = await db
    .select({ listId: listItems.listId })
    .from(listItems)
    .innerJoin(lists, eq(lists.id, listItems.listId))
    .where(and(eq(lists.userId, userId), eq(listItems.entryId, entryId)));
  return rows.map((r) => r.listId);
}

/** The first kanji form and the first reading of each entry, for display. */
export async function headwords(db: Db, entryIds: number[]): Promise<Map<number, Headword>> {
  const result = new Map<number, Headword>();
  if (entryIds.length === 0) return result;
  const [kanjiRows, readingRows] = await Promise.all([
    db
      .select({ entryId: entryKanji.entryId, text: entryKanji.text })
      .from(entryKanji)
      .where(inArray(entryKanji.entryId, entryIds))
      .orderBy(asc(entryKanji.position)),
    db
      .select({ entryId: entryReadings.entryId, text: entryReadings.text })
      .from(entryReadings)
      .where(inArray(entryReadings.entryId, entryIds))
      .orderBy(asc(entryReadings.position)),
  ]);
  for (const id of entryIds) {
    const kanji = kanjiRows.find((k) => k.entryId === id)?.text ?? null;
    const reading = readingRows.find((r) => r.entryId === id)?.text;
    if (reading) result.set(id, { entryId: id, kanji, reading });
  }
  return result;
}

export async function recordSearch(db: Db, userId: string, query: string, lang: GlossLang) {
  await db.insert(searchHistory).values({ userId, query, lang });
}

export async function searchHistoryOf(db: Db, userId: string, limit: number) {
  return db
    .select({
      id: searchHistory.id,
      query: searchHistory.query,
      lang: searchHistory.lang,
      createdAt: searchHistory.createdAt,
    })
    .from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy(desc(searchHistory.createdAt), desc(searchHistory.id))
    .limit(limit);
}

export async function clearSearchHistory(db: Db, userId: string) {
  await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
}

/** Adds searches made before signing in (from this browser). */
export async function syncSearchHistory(
  db: Db,
  userId: string,
  items: { query: string; lang: GlossLang; createdAt: Date }[],
) {
  if (items.length === 0) return;
  await db
    .insert(searchHistory)
    .values(items.map((i) => ({ userId, query: i.query, lang: i.lang, createdAt: i.createdAt })));
}

/** The reader's display preferences, as saved on the server. */
export async function preferencesOf(db: Db, userId: string): Promise<UserPreferences> {
  const [row] = await db
    .select({ preferences: users.preferences })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.preferences ?? {};
}

/** Saves the given preferences, keeping the others. */
export async function savePreferences(db: Db, userId: string, patch: UserPreferences) {
  await db
    .update(users)
    .set({ preferences: sql`${users.preferences} || ${JSON.stringify(patch)}::jsonb` })
    .where(eq(users.id, userId));
  return preferencesOf(db, userId);
}
