export type Script = "kanji" | "hiragana" | "katakana" | "kana" | "romaji" | "latin" | "mixed";

const KANJI = /[㐀-䶿一-鿿豈-﫿々〆ヵヶ]/;
const HIRAGANA = /[ぁ-ゟ]/;
const KATAKANA = /[゠-ヿｦ-ﾟ]/;
const LATIN = /[a-zA-ZÀ-ɏ]/;

/** Characters that can appear in a romaji spelling of Japanese (after removing macrons). */
const ROMAJI_ONLY = /^[a-z'\-\s]+$/;

export function hasKanji(s: string): boolean {
  return KANJI.test(s);
}

/**
 * Classifies a search query by the writing system(s) it uses.
 * "romaji" means the latin text is also a valid romanisation of Japanese;
 * "latin" means it is latin text that cannot be romaji (e.g. contains "l" or "x" alone, accents).
 */
export function detectScript(input: string): Script {
  const s = input.trim();
  const hasK = KANJI.test(s);
  const hasH = HIRAGANA.test(s);
  const hasKt = KATAKANA.test(s);
  const hasL = LATIN.test(s);

  if (hasL && (hasK || hasH || hasKt)) return "mixed";
  if (hasK) return "kanji";
  if (hasH && hasKt) return "kana";
  if (hasH) return "hiragana";
  if (hasKt) return "katakana";
  if (hasL) return isPlausibleRomaji(s) ? "romaji" : "latin";
  return "latin";
}

const ROMAJI_SYLLABLE =
  /^(?:n'?(?![aiueoy])|([kgsztdnhbpmrwfjcv])\1|(?:ky|gy|sh|sy|ch|ts|ty|dy|ny|hy|by|py|my|ry|j|zy|f|v|ts)[aiueo]|[kgsztdnhbpmrywfjv]?[aiueo]|[āīūēō]|[\s\-'])/i;

/** True when the whole string can be segmented into Hepburn / kunrei romaji syllables. */
export function isPlausibleRomaji(input: string): boolean {
  // Drop macrons (ō) and circumflexes (ô) only; other accents (é) mean it is not romaji.
  let s = input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0302\u0304]/g, "");
  if (!s || !ROMAJI_ONLY.test(s)) return false;
  while (s.length > 0) {
    const m = ROMAJI_SYLLABLE.exec(s);
    if (!m || m[0].length === 0) return false;
    s = s.slice(m[0].length);
  }
  return true;
}
