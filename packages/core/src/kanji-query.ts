/**
 * "梅香 #kanji" asks for the details of each kanji alone (without a search): one page per kanji
 * in the list, the first one open. Returns the distinct kanji in order, or null when the query is
 * not of that form.
 */
export function kanjiQueryLiterals(input: string): string[] | null {
  const match = /^\s*((?:\p{Script=Han})+)\s*#kanji\s*$/iu.exec(input);
  if (!match?.[1]) return null;
  return [...new Set([...match[1]])];
}
