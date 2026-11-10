import { katakanaToHiragana, romajiToHiragana } from "./kana";
import { detectScript, type Script } from "./script";

export interface NormalizedQuery {
  raw: string;
  script: Script;
  /** Japanese forms to look up (kanji/kana as typed, plus hiragana-normalised reading). */
  japanese: string[];
  /** Text to search in English/French glosses, when the query could be a translation. */
  gloss: string | null;
}

export function normalizeQuery(input: string): NormalizedQuery {
  const raw = input.normalize("NFKC").trim();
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
      japanese.add(romajiToHiragana(raw));
      gloss = raw.toLowerCase();
      break;
    case "latin":
      gloss = raw.toLowerCase();
      break;
  }

  return { raw, script, japanese: [...japanese].filter(Boolean), gloss };
}
