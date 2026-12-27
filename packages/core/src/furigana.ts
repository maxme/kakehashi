import { katakanaToHiragana } from "./kana";

/** A piece of a written word: plain text, or kanji with the reading that goes above them. */
export interface FuriganaSegment {
  text: string;
  /** Reading of this kanji (in the reading's own script); absent for kana. */
  reading?: string;
}

/** The readings of one kanji, as dictionaries list them (e.g. "まね.く", "-て"). */
export type KanjiReadings = (char: string) => readonly string[];

const KANJI = /[\p{Script=Han}々〆ヵヶ]/u;

/** A dictionary reading as the part that is read: no okurigana after "." and no dashes. */
function readingStem(reading: string): string {
  return katakanaToHiragana(reading.split(".")[0]?.replace(/-/g, "") ?? "");
}

/**
 * The stem with its first kana also voiced or half-voiced: a kanji read with rendaku (端 は in
 * 半端 becomes ぱ, はんぱ) is written with the changed kana in the reading.
 */
function rendakuForms(stem: string): string[] {
  const first = stem.charAt(0);
  const rest = stem.slice(first.length);
  const base = first.normalize("NFD").charAt(0);
  if (!base) return [];
  // NFC: the voiced and half-voiced kana are single characters in the reading.
  return [
    ...new Set(
      [stem, `${base}${rest}`, `${base}\u3099${rest}`, `${base}\u309a${rest}`].map((f) =>
        f.normalize("NFC"),
      ),
    ),
  ];
}

/**
 * Gives each kanji of a run its own part of the reading, using the readings of each kanji.
 * 手招 read てまね: 手 takes て and 招 takes まね. Null when no split fits.
 */
function splitRun(
  run: string,
  reading: string,
  readingsOf: KanjiReadings,
): FuriganaSegment[] | null {
  const chars = [...run];
  const hira = katakanaToHiragana(reading);
  const candidates = chars.map((c) =>
    [...new Set(readingsOf(c).map(readingStem).flatMap(rendakuForms))]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length),
  );
  const split = (i: number, at: number): FuriganaSegment[] | null => {
    if (i === chars.length) return at === hira.length ? [] : null;
    for (const stem of candidates[i] ?? []) {
      if (!hira.startsWith(stem, at)) continue;
      const rest = split(i + 1, at + stem.length);
      if (rest)
        return [{ text: chars[i] ?? "", reading: reading.slice(at, at + stem.length) }, ...rest];
    }
    return null;
  };
  return split(0, 0);
}

/**
 * Splits a written word and its reading so that each kanji gets its own reading, and the kana
 * written in the word (okurigana) get none: 何があっても / なにがあっても gives 何 (なに) followed
 * by があっても. Kanji written together are split with their readings when `readingsOf` is given
 * (手招く / てまねく gives 手 (て) and 招 (まね)); otherwise they share their reading.
 * Returns null when the reading cannot be aligned with the word.
 */
export function furiganaSegments(
  form: string,
  reading: string,
  readingsOf?: KanjiReadings,
): FuriganaSegment[] | null {
  const runs = form.match(/[\p{Script=Han}々〆ヵヶ]+|[^\p{Script=Han}々〆ヵヶ]+/gu) ?? [];
  const hira = katakanaToHiragana(reading);
  // Kana map one to one, so positions in the hiragana reading are positions in the original.
  if (hira.length !== reading.length) return null;

  const segments: FuriganaSegment[] = [];
  let pos = 0;
  // The kanji run still waiting for its reading: its text, and its segment position.
  let pending: { text: string; index: number } | null = null;

  /** Gives the reading slice [pos, end) to the pending kanji run, one kanji at a time if possible. */
  const resolve = (end: number): boolean => {
    if (!pending) return true;
    if (end <= pos) return false; // every kanji group needs at least one kana of reading
    const part = reading.slice(pos, end);
    const split =
      readingsOf && [...pending.text].length > 1 ? splitRun(pending.text, part, readingsOf) : null;
    segments.splice(pending.index, 1, ...(split ?? [{ text: pending.text, reading: part }]));
    pending = null;
    pos = end;
    return true;
  };

  for (const run of runs) {
    if (KANJI.test(run)) {
      pending = { text: run, index: segments.length };
      segments.push({ text: run });
      continue;
    }
    const kana = katakanaToHiragana(run);
    // A kanji run still waiting for its reading needs at least one kana of it, so an okurigana
    // that starts the same way (言い方 / いいかた: 言 is い, then okurigana い) is searched after it.
    const at = hira.indexOf(kana, pending ? pos + 1 : pos);
    if (at < 0) return null;
    if (pending) {
      if (!resolve(at)) return null;
    } else if (at !== pos) {
      return null; // kana in the reading that the word does not write
    }
    segments.push({ text: run });
    pos = at + kana.length;
  }
  if (pending) {
    if (!resolve(reading.length)) return null;
  } else if (pos !== reading.length) {
    return null;
  }
  return segments;
}
