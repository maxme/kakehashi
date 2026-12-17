import type { FuriganaSegment } from "./furigana";
import { katakanaToHiragana } from "./kana";

/**
 * The reading a word gives one kanji, from the word's furigana segments: 花 in 花火 (はなび) reads
 * はな. Null when the word does not split that kanji out (a segment 花火 read as a whole is not
 * guessed at).
 */
export function kanjiReadingInWord(
  literal: string,
  segments: readonly FuriganaSegment[] | null | undefined,
): string | null {
  const reading = segments?.find((s) => s.text === literal && s.reading)?.reading;
  return reading ? katakanaToHiragana(reading) : null;
}
