// Spelling tolerance for kana queries. Used by the server search (packages/db).

/** Kana queries of this many characters or more also accept one spelling mistake. */
export const TYPO_MIN_LENGTH = 4;

/**
 * True when `candidate` is `query` with one mistake, for queries long enough to forgive one (see
 * TYPO_MIN_LENGTH): a character replaced, added or removed, or two neighbouring characters swapped
 * ("まなけもの" → "なまけもの", where ま and な trade places). Shorter queries are not corrected.
 */
export function isOneTypoAway(query: string, candidate: string): boolean {
  if (query.length < TYPO_MIN_LENGTH || query === candidate) return false;
  if (Math.abs(query.length - candidate.length) > 1) return false;
  if (query.length === candidate.length) {
    const differing = [...query].flatMap((c, i) => (c === candidate[i] ? [] : [i]));
    const [first, second] = differing;
    if (
      differing.length === 2 &&
      second === (first ?? -2) + 1 &&
      query[first ?? 0] === candidate[second ?? 0] &&
      query[second ?? 0] === candidate[first ?? 0]
    ) {
      return true;
    }
  }
  return editDistance(query, candidate, 1) <= 1;
}

/** Levenshtein distance, or max + 1 as soon as it is known to be larger than `max`. */
function editDistance(a: string, b: string, max: number): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(
        (prev[j] ?? Infinity) + 1,
        (cur[j - 1] ?? Infinity) + 1,
        (prev[j - 1] ?? Infinity) + cost,
      );
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length] ?? max + 1;
}
