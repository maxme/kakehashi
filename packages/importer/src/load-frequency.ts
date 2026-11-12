import { hasKanji, katakanaToHiragana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { eq } from "drizzle-orm";
import { chunks } from "./chunks";

/** One lemma of a corpus word list, with its normalised share of that corpus. */
export interface FrequencyRow {
  /** Dictionary form as written (kanji or kana). */
  lemma: string;
  /** Its reading in katakana, as the corpus gives it. */
  reading: string;
  usage: number;
}

// Columns of the BCCWJ word list (see BCCWJ_frequencylist_manual): the lemma, its reading,
// and 使用率_PN_FL, the share of the newspaper sample (normalised, unlike the raw count 度数_PN_FL).
const COL_READING = 2;
const COL_LEMMA = 3;
const COL_NEWSPAPER_USAGE = 18;

/**
 * Newspaper usage per lemma from a decoded BCCWJ word list (tab-separated, header first).
 * A lemma split over several rows (one per part of speech) is summed.
 */
export function parseBccwjNewspapers(text: string): FrequencyRow[] {
  const totals = new Map<string, FrequencyRow>();
  const lines = text.split(/\r?\n/);
  for (const line of lines.slice(1)) {
    const cols = line.split("\t");
    const lemma = cols[COL_LEMMA]?.trim();
    const reading = cols[COL_READING]?.trim();
    const usage = Number(cols[COL_NEWSPAPER_USAGE]);
    if (!lemma || !reading || !Number.isFinite(usage) || usage <= 0) continue;
    const key = `${lemma}|${reading}`;
    const row = totals.get(key);
    if (row) row.usage += usage;
    else totals.set(key, { lemma, reading, usage });
  }
  return [...totals.values()];
}

/**
 * Stores the rank of each dictionary entry for one corpus. A lemma with kanji matches the
 * entries written with it; a kana lemma matches entries with that reading. Ranks come from
 * the usage across the whole list (1 = most common); an entry takes the best rank among its
 * lemmas. Re-runnable: this source's rows are replaced.
 */
export async function loadFrequencies(
  db: Db,
  source: string,
  rows: FrequencyRow[],
): Promise<number> {
  await db.delete(schema.entryFrequencies).where(eq(schema.entryFrequencies.source, source));

  // Competition ranking: a lemma's rank is 1 plus the number of lemmas used more often.
  const usages = rows.map((r) => r.usage).sort((a, b) => b - a);
  const rankOf = (usage: number) => {
    let lo = 0;
    let hi = usages.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((usages[mid] ?? 0) > usage) lo = mid + 1;
      else hi = mid;
    }
    return lo + 1;
  };

  const byKanji = new Map<string, number[]>();
  const byReading = new Map<string, number[]>();
  const kanjiRows = await db.select().from(schema.entryKanji);
  for (const k of kanjiRows) push(byKanji, k.text, k.entryId);
  const readingRows = await db.select().from(schema.entryReadings);
  for (const r of readingRows) push(byReading, r.hiragana, r.entryId);

  const best = new Map<number, { rank: number; usage: number }>();
  for (const row of rows) {
    const rank = rankOf(row.usage);
    const ids = hasKanji(row.lemma)
      ? (byKanji.get(row.lemma) ?? [])
      : (byReading.get(katakanaToHiragana(row.reading)) ?? []);
    for (const id of ids) {
      const current = best.get(id);
      if (!current || rank < current.rank) best.set(id, { rank, usage: row.usage });
    }
  }

  const stored = [...best.entries()].map(([entryId, v]) => ({
    entryId,
    source,
    rank: v.rank,
    usage: v.usage,
  }));
  for (const batch of chunks(stored)) {
    await db.insert(schema.entryFrequencies).values(batch);
  }
  return stored.length;
}

function push(map: Map<string, number[]>, key: string, value: number) {
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else map.set(key, [value]);
}
