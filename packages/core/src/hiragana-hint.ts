import { romajiToHiragana } from "./kana";
import { isPlausibleRomaji } from "./script";

const ALL_KANA = /^[ぁ-ゖゝゞー]+$/u;

/**
 * While typing romaji ("neko"), the hiragana it would read as ("ねこ"), to show under the box.
 * Null when the input is not plausible romaji, or when it does not convert fully to kana (then
 * there is nothing to show). Hashtags and kanji are never converted.
 */
export function hiraganaHint(input: string): string | null {
  const typed = input.trim();
  if (!typed || !isPlausibleRomaji(typed)) return null;
  const kana = romajiToHiragana(typed);
  return ALL_KANA.test(kana) ? kana : null;
}
