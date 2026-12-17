/**
 * "花 #compare 花火" asks to compare two entries side by side: a kanji with a word, two words or
 * two kanji. Returns the two sides, trimmed, or null when the query is not of that form.
 */
export function compareQuerySides(input: string): [string, string] | null {
  const match = /^\s*(.+?)\s*#compare\s*(.+?)\s*$/iu.exec(input);
  if (!match?.[1] || !match[2]) return null;
  return [match[1], match[2]];
}
