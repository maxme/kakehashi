import { SaxesParser } from "saxes";
import { drive } from "./xml";

export interface KanjidicCharacter {
  literal: string;
  strokeCount: number;
  grade: number | null;
  /** Pre-2010 JLPT level (1–4), as given by KANJIDIC2. */
  jlpt: number | null;
  frequency: number | null;
  radical: number | null;
  onReadings: string[];
  kunReadings: string[];
  nanori: string[];
  meaningsEn: string[];
  meaningsFr: string[];
}

/** Streams KANJIDIC2 XML into characters with Japanese readings and EN/FR meanings. */
export function parseKanjidic(chunks: AsyncIterable<string>): AsyncGenerator<KanjidicCharacter> {
  const parser = new SaxesParser();
  const out: KanjidicCharacter[] = [];
  let char: KanjidicCharacter | null = null;
  let attrs: Record<string, string> = {};
  let text = "";

  parser.on("opentag", (tag) => {
    text = "";
    attrs = tag.attributes as Record<string, string>;
    if (tag.name === "character") {
      char = {
        literal: "",
        strokeCount: 0,
        grade: null,
        jlpt: null,
        frequency: null,
        radical: null,
        onReadings: [],
        kunReadings: [],
        nanori: [],
        meaningsEn: [],
        meaningsFr: [],
      };
    }
  });
  parser.on("text", (t) => {
    text += t;
  });
  parser.on("closetag", (tag) => {
    const value = text.trim();
    text = "";
    if (!char) return;
    switch (tag.name) {
      case "literal":
        char.literal = value;
        break;
      case "stroke_count":
        // The first stroke_count is the accepted one; others are common miscounts.
        if (char.strokeCount === 0) char.strokeCount = Number(value);
        break;
      case "grade":
        char.grade = Number(value);
        break;
      case "jlpt":
        char.jlpt = Number(value);
        break;
      case "freq":
        char.frequency = Number(value);
        break;
      case "rad_value":
        if (attrs.rad_type === "classical") char.radical = Number(value);
        break;
      case "reading":
        if (attrs.r_type === "ja_on") char.onReadings.push(value);
        else if (attrs.r_type === "ja_kun") char.kunReadings.push(value);
        break;
      case "nanori":
        char.nanori.push(value);
        break;
      case "meaning":
        if (!attrs.m_lang) char.meaningsEn.push(value);
        else if (attrs.m_lang === "fr") char.meaningsFr.push(value);
        break;
      case "character":
        out.push(char);
        char = null;
        break;
    }
  });
  return drive(parser, chunks, out);
}
