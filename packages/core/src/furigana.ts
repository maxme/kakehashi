import { katakanaToHiragana } from "./kana";

/** A piece of a written word: plain text, or kanji with the reading that goes above them. */
export interface FuriganaSegment {
  text: string;
  /** Reading of this kanji group (in the reading's own script); absent for kana. */
  reading?: string;
}

const KANJI_RUN = /[\p{Script=Han}々〆ヵヶ]+/gu;

/**
 * Splits a written word and its reading so that each kanji group gets its own reading, and the
 * kana written in the word (okurigana) get none: 何があっても / なにがあっても gives 何 (なに)
 * followed by があっても. Returns one segment for the whole word when the reading cannot be
 * aligned with it (the caller then falls back to a single annotation).
 */
export function furiganaSegments(form: string, reading: string): FuriganaSegment[] | null {
  const runs = form.match(/[\p{Script=Han}々〆ヵヶ]+|[^\p{Script=Han}々〆ヵヶ]+/gu) ?? [];
  const hira = katakanaToHiragana(reading);
  // Kana map one to one, so positions in the hiragana reading are positions in the original.
  if (hira.length !== reading.length) return null;

  const segments: FuriganaSegment[] = [];
  let pos = 0;
  let pending: number | null = null; // segment index of a kanji group still waiting for its reading
  for (const run of runs) {
    if (KANJI_RUN.test(run)) {
      KANJI_RUN.lastIndex = 0;
      pending = segments.length;
      segments.push({ text: run });
      continue;
    }
    KANJI_RUN.lastIndex = 0;
    const kana = katakanaToHiragana(run);
    const at = hira.indexOf(kana, pos);
    if (at < 0) return null;
    if (pending !== null) {
      if (at === pos) return null; // a kanji group needs at least one kana of reading
      segments[pending] = { text: segments[pending]?.text ?? "", reading: reading.slice(pos, at) };
      pending = null;
    } else if (at !== pos) {
      return null; // kana in the reading that the word does not write
    }
    segments.push({ text: run });
    pos = at + kana.length;
  }
  if (pending !== null) {
    if (pos >= reading.length) return null;
    segments[pending] = { text: segments[pending]?.text ?? "", reading: reading.slice(pos) };
  } else if (pos !== reading.length) {
    return null;
  }
  return segments;
}
