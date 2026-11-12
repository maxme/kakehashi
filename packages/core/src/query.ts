import { katakanaToHiragana, romajiReadings } from "./kana";
import { detectScript, type Script } from "./script";

export interface NormalizedQuery {
  raw: string;
  script: Script;
  /** Japanese forms to look up (kanji/kana as typed, plus hiragana-normalised reading). */
  japanese: string[];
  /** Text to search in English/French glosses, when the query could be a translation. */
  gloss: string | null;
}

/** Dashes used as separators (ASCII, Unicode hyphens and the minus sign). */
const DASHES = /[\u2010-\u2015\u2212]/g;

export function normalizeQuery(input: string): NormalizedQuery {
  // "se−ta−" with a minus sign is the same as "se-ta-".
  const typed = input.normalize("NFKC").replace(DASHES, "-").trim();
  const kana = detectScript(typed);
  // In kana a dash only separates syllables ("せ-た-" is せた), so it is dropped.
  const raw =
    kana === "hiragana" || kana === "katakana" || kana === "kana" ? typed.replace(/-/g, "") : typed;
  const script = detectScript(raw);
  const japanese = new Set<string>();
  let gloss: string | null = null;

  switch (script) {
    case "kanji":
    case "mixed":
      japanese.add(raw);
      break;
    case "hiragana":
    case "katakana":
    case "kana":
      japanese.add(raw);
      japanese.add(katakanaToHiragana(raw));
      break;
    case "romaji":
      for (const reading of romajiReadings(raw)) japanese.add(reading);
      gloss = raw.toLowerCase();
      break;
    case "latin":
      gloss = raw.toLowerCase();
      break;
  }

  return { raw, script, japanese: [...japanese].filter(Boolean), gloss };
}
