/**
 * "猫 #kanji" asks for the kanji's details alone: the same page as a kanji link (?k=猫).
 * Returns the kanji, or null when the query is not of that form.
 */
export function kanjiQueryLiteral(input: string): string | null {
  const match = /^\s*(\p{Script=Han})\s*#kanji\s*$/iu.exec(input);
  return match?.[1] ?? null;
}
