import { hasKanji, katakanaToHiragana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { eq } from "drizzle-orm";
import { chunks } from "./chunks";

/** A word of a frequency list: its rank (1 = most common) and, when the list has one, its usage. */
export interface FrequencyTerm {
  /** Written form (kanji or kana) as the list gives it. */
  term: string;
  /** Reading in katakana or hiragana, when the list gives it. */
  reading: string | null;
  rank: number;
  /** Normalised share of the corpus, when the list gives it. */
  usage: number | null;
}

// Columns of the BCCWJ word list (see BCCWJ_frequencylist_manual): the lemma, its reading,
// and 使用率_PN_FL, the share of the newspaper sample (normalised, unlike the raw count 度数_PN_FL).
const COL_READING = 2;
const COL_LEMMA = 3;
const COL_NEWSPAPER_USAGE = 18;

/**
 * Newspaper frequency from a decoded BCCWJ word list (tab-separated, header first). A lemma
 * split over several rows (one per part of speech) is summed, then ranked by usage: a lemma's
 * rank is 1 plus the number of lemmas used more often.
 */
export function parseBccwjNewspapers(text: string): FrequencyTerm[] {
  const totals = new Map<string, { term: string; reading: string; usage: number }>();
  for (const line of text.split(/\r?\n/).slice(1)) {
    const cols = line.split("\t");
    const term = cols[COL_LEMMA]?.trim();
    const reading = cols[COL_READING]?.trim();
    const usage = Number(cols[COL_NEWSPAPER_USAGE]);
    if (!term || !reading || !Number.isFinite(usage) || usage <= 0) continue;
    const key = `${term}|${reading}`;
    const row = totals.get(key);
    if (row) row.usage += usage;
    else totals.set(key, { term, reading, usage });
  }
  const sorted = [...totals.values()].sort((a, b) => b.usage - a.usage);
  const rankOf = competitionRanks(sorted.map((r) => r.usage));
  return sorted.map((r, i) => ({
    term: r.term,
    reading: r.reading,
    rank: rankOf(i),
    usage: r.usage,
  }));
}

/**
 * Yomitan frequency dictionary (term_meta_bank_*.json, as Jiten exports it): entries are
 * `[term, "freq", {value, displayValue}]`, or `[term, "freq", {reading, frequency: {value}}]`
 * when the term needs its reading. `value` is already the rank (1 = most common).
 */
export function parseYomitanFrequency(json: string): FrequencyTerm[] {
  const bank = JSON.parse(json) as [string, string, unknown][];
  const terms: FrequencyTerm[] = [];
  for (const [term, kind, data] of bank) {
    if (kind !== "freq" || typeof data !== "object" || data === null) continue;
    const d = data as { value?: unknown; reading?: unknown; frequency?: { value?: unknown } };
    const value = typeof d.value === "number" ? d.value : d.frequency?.value;
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    terms.push({
      term,
      reading: typeof d.reading === "string" ? d.reading : null,
      rank: value,
      usage: null,
    });
  }
  return terms;
}

/**
 * Stores the rank of each dictionary entry for one list. A term with kanji matches the entries
 * written with it and, when the list gives one, read that way (天 てん is not 天 あめ). A kana
 * term matches the entries written in kana only (あめ is not 雨 or 飴). An entry takes the best
 * rank among its terms. Re-runnable: this source's rows are replaced.
 */
export async function loadFrequencies(
  db: Db,
  source: string,
  terms: FrequencyTerm[],
): Promise<number> {
  await db.delete(schema.entryFrequencies).where(eq(schema.entryFrequencies.source, source));

  const kanjiRows = await db.select().from(schema.entryKanji);
  const readingRows = await db.select().from(schema.entryReadings);
  const written = new Map<string, number[]>();
  for (const k of kanjiRows) push(written, k.text, k.entryId);
  const readingsOf = new Map<number, Set<string>>();
  for (const r of readingRows) {
    const set = readingsOf.get(r.entryId) ?? new Set<string>();
    set.add(r.hiragana);
    readingsOf.set(r.entryId, set);
  }
  const kanaOnly = new Map<string, number[]>();
  const withKanji = new Set(kanjiRows.map((k) => k.entryId));
  for (const r of readingRows) {
    if (!withKanji.has(r.entryId)) push(kanaOnly, r.hiragana, r.entryId);
  }

  const idsFor = (t: FrequencyTerm): number[] => {
    if (!hasKanji(t.term)) return kanaOnly.get(katakanaToHiragana(t.term)) ?? [];
    const ids = written.get(t.term) ?? [];
    if (t.reading === null) return ids;
    const reading = katakanaToHiragana(t.reading);
    return ids.filter((id) => readingsOf.get(id)?.has(reading));
  };

  const best = new Map<number, { rank: number; usage: number | null }>();
  for (const t of terms) {
    for (const id of idsFor(t)) {
      const current = best.get(id);
      if (!current || t.rank < current.rank) best.set(id, { rank: t.rank, usage: t.usage });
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

/** Rank of the item at each index of a list sorted by descending value (ties share a rank). */
function competitionRanks(sortedDesc: number[]): (index: number) => number {
  return (index) => {
    const value = sortedDesc[index] ?? 0;
    let lo = 0;
    let hi = sortedDesc.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((sortedDesc[mid] ?? 0) > value) lo = mid + 1;
      else hi = mid;
    }
    return lo + 1;
  };
}

function push(map: Map<string, number[]>, key: string, value: number) {
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else map.set(key, [value]);
}
