import { toHiragana, toKatakana, toRomaji } from "wanakana";

const MACRONS: Record<string, string> = {
  ā: "aa",
  ī: "ii",
  ū: "uu",
  ē: "ee",
  ō: "ou",
  â: "aa",
  î: "ii",
  û: "uu",
  ê: "ee",
  ô: "ou",
};

/** Converts romaji (including macrons) to hiragana. */
export function romajiToHiragana(input: string): string {
  const expanded = input.toLowerCase().replace(/[āīūēōâîûêô]/g, (c) => MACRONS[c] ?? c);
  return toHiragana(expanded.replace(/[\s-]+/g, ""));
}

/** Normalises any kana to hiragana so that ネコ and ねこ match the same reading. */
export function katakanaToHiragana(input: string): string {
  return toHiragana(input, { passRomaji: true });
}

export function hiraganaToKatakana(input: string): string {
  return toKatakana(input, { passRomaji: true });
}

/** Hepburn romanisation, used to precompute a searchable romaji column. */
export function kanaToRomaji(input: string): string {
  return toRomaji(input);
}
