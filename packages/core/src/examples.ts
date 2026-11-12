/**
 * Keeps the first example per translation, up to `limit`. Tatoeba has several Japanese sentences
 * with the same English and French translation (雨は止んだ / 雨が止んだ); showing both repeats
 * the same example. Rows are taken in the order given.
 */
export function distinctExamples<T extends { en: string | null; fr: string | null }>(
  rows: T[],
  limit: number,
): T[] {
  const seenEn = new Set<string>();
  const seenFr = new Set<string>();
  const kept: T[] = [];
  for (const row of rows) {
    const en = row.en?.trim().toLowerCase() || null;
    const fr = row.fr?.trim().toLowerCase() || null;
    if ((en !== null && seenEn.has(en)) || (fr !== null && seenFr.has(fr))) continue;
    if (en !== null) seenEn.add(en);
    if (fr !== null) seenFr.add(fr);
    kept.push(row);
    if (kept.length >= limit) break;
  }
  return kept;
}
