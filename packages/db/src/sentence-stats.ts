import { sql } from "drizzle-orm";
import type { Db } from "./index";

/** Counts of the example sentences: how many have English, French (Tatoeba or machine) and links. */
export interface SentenceStats {
  total: number;
  withEnglish: number;
  frenchFromTatoeba: number;
  frenchMachine: number;
  frenchMissing: number;
  linkedToEntries: number;
  verifiedLinks: number;
  entriesWithSentences: number;
}

/** Sentence statistics for the admin page, from one query. */
export async function sentenceStats(db: Db): Promise<SentenceStats> {
  const rows = await db.execute<Record<string, string | number | null>>(sql`
    SELECT
      count(*) AS total,
      count(en) AS with_english,
      count(*) FILTER (WHERE fr IS NOT NULL AND fr_model IS NULL) AS fr_tatoeba,
      count(*) FILTER (WHERE fr_model IS NOT NULL) AS fr_machine,
      count(*) FILTER (WHERE fr IS NULL) AS fr_missing,
      (SELECT count(DISTINCT sentence_id) FROM entry_sentences) AS linked,
      (SELECT count(DISTINCT sentence_id) FROM entry_sentences WHERE verified) AS verified,
      (SELECT count(DISTINCT entry_id) FROM entry_sentences) AS entries_with
    FROM sentences
  `);
  const row = rows[0] ?? {};
  const n = (key: string) => Number(row[key] ?? 0);
  return {
    total: n("total"),
    withEnglish: n("with_english"),
    frenchFromTatoeba: n("fr_tatoeba"),
    frenchMachine: n("fr_machine"),
    frenchMissing: n("fr_missing"),
    linkedToEntries: n("linked"),
    verifiedLinks: n("verified"),
    entriesWithSentences: n("entries_with"),
  };
}
