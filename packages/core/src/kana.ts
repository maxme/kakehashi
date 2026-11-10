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

// Vowel of each hiragana (small ゃゅょ give the vowel of the combined syllable).
const VOWELS: Record<string, string> = {};
for (const [vowel, chars] of [
  ["a", "あぁかがさざただなはばぱまやゃらわ"],
  ["i", "いぃきぎしじちぢにひびぴみり"],
  ["u", "うぅくぐすずつづぬふぶぷむゆゅるゔ"],
  ["e", "えぇけげせぜてでねへべぺめれ"],
  ["o", "おぉこごそぞとどのほぼぽもよょろを"],
] as const) {
  for (const c of chars) VOWELS[c] = vowel;
}
const PLAIN_VOWEL: Record<string, string> = { あ: "a", い: "i", う: "u", え: "e", お: "o" };
const SAME_SOUND: Record<string, string> = { は: "わ", を: "お", へ: "え", ぢ: "じ", づ: "ず" };
const N_ROW = "なにぬねの";

/**
 * A forgiving spelling key for kana, so that common romanisation mistakes still match:
 * long vowels (dozo / douzo, tokyo / toukyou, sensee / sensei), small っ (kite / kitte),
 * a missing ん before な-row (konichiwa / konnichiwa), and kana that sound alike
 * (は/わ, を/お, へ/え, ぢ/じ, づ/ず). Input must be hiragana.
 */
export function looseKana(hiragana: string): string {
  let out = "";
  let previousVowel = "";
  const chars = [...hiragana.replace(/ー/g, "")];
  chars.forEach((raw, i) => {
    const c = SAME_SOUND[raw] ?? raw;
    if (c === "っ") return;
    const next = chars[i + 1];
    if (c === "ん" && next !== undefined && N_ROW.includes(next)) return;
    const plain = PLAIN_VOWEL[c];
    const lengthens =
      plain !== undefined &&
      (plain === previousVowel ||
        (plain === "u" && previousVowel === "o") ||
        (plain === "i" && previousVowel === "e"));
    if (lengthens) return;
    out += c;
    previousVowel = VOWELS[c] ?? "";
  });
  return out;
}
