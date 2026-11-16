/** Rank limits of the frequency levels, the most common first (see frequencyLevel). */
export const FREQUENCY_LEVELS = [1000, 3000, 10000, 30000] as const;

/**
 * How common a word is, from its rank in a frequency list: 5 for the 1,000 most frequent
 * words, then 4, 3, 2 for each limit of FREQUENCY_LEVELS, and 1 for anything rarer.
 */
export function frequencyLevel(rank: number): 1 | 2 | 3 | 4 | 5 {
  const index = FREQUENCY_LEVELS.findIndex((limit) => rank <= limit);
  return (index === -1 ? 1 : 5 - index) as 1 | 2 | 3 | 4 | 5;
}
