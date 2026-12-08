import { SaxesParser } from "saxes";

export interface JmdictKanji {
  text: string;
  info: string[];
  priority: string[];
}

export interface JmdictReading {
  text: string;
  noKanji: boolean;
  restrictTo: string[];
  priority: string[];
}

export interface JmdictSense {
  partsOfSpeech: string[];
  fields: string[];
  misc: string[];
  info: string | null;
  glosses: { lang: "en" | "fr"; text: string }[];
}

export interface JmdictEntry {
  id: number;
  kanji: JmdictKanji[];
  readings: JmdictReading[];
  senses: JmdictSense[];
}

const LANGS: Record<string, "en" | "fr"> = { eng: "en", fre: "fr" };
const XML_ENTITIES = new Set(["amp", "lt", "gt", "quot", "apos"]);

/**
 * JMdict encodes tags such as part of speech as DTD entities (`&v1;`). We want the tag
 * name, not its expansion, so replace each custom entity reference with its name.
 */
function replaceEntities(text: string): string {
  return text.replace(/&([a-zA-Z][\w.-]*);/g, (m, name: string) =>
    XML_ENTITIES.has(name) ? m : name,
  );
}

/** Streams JMdict XML (as decoded text chunks) into entries with English and French glosses. */
export async function* parseJmdict(chunks: AsyncIterable<string>): AsyncGenerator<JmdictEntry> {
  const parser = new SaxesParser();
  const done: JmdictEntry[] = [];

  let entry: JmdictEntry | null = null;
  let kanji: JmdictKanji | null = null;
  let reading: JmdictReading | null = null;
  let sense: JmdictSense | null = null;
  let glossLang: "en" | "fr" | null = null;
  let text = "";

  parser.on("opentag", (tag) => {
    text = "";
    switch (tag.name) {
      case "entry":
        entry = { id: 0, kanji: [], readings: [], senses: [] };
        break;
      case "k_ele":
        kanji = { text: "", info: [], priority: [] };
        break;
      case "r_ele":
        reading = { text: "", noKanji: false, restrictTo: [], priority: [] };
        break;
      case "sense":
        sense = { partsOfSpeech: [], fields: [], misc: [], info: null, glosses: [] };
        break;
      case "gloss": {
        const lang = tag.attributes["xml:lang"];
        glossLang = LANGS[typeof lang === "string" ? lang : "eng"] ?? null;
        break;
      }
      case "re_nokanji":
        if (reading) reading.noKanji = true;
        break;
    }
  });

  parser.on("text", (t) => {
    text += t;
  });

  parser.on("closetag", (tag) => {
    const value = text.trim();
    text = "";
    if (!entry) return;
    switch (tag.name) {
      case "ent_seq":
        entry.id = Number(value);
        break;
      case "keb":
        if (kanji) kanji.text = value;
        break;
      case "ke_inf":
        kanji?.info.push(value);
        break;
      case "ke_pri":
        kanji?.priority.push(value);
        break;
      case "k_ele":
        if (kanji) entry.kanji.push(kanji);
        kanji = null;
        break;
      case "reb":
        if (reading) reading.text = value;
        break;
      case "re_restr":
        reading?.restrictTo.push(value);
        break;
      case "re_pri":
        reading?.priority.push(value);
        break;
      case "r_ele":
        if (reading) entry.readings.push(reading);
        reading = null;
        break;
      case "pos":
        sense?.partsOfSpeech.push(value);
        break;
      case "field":
        sense?.fields.push(value);
        break;
      case "misc":
        sense?.misc.push(value);
        break;
      case "s_inf":
        if (sense) sense.info = value;
        break;
      case "gloss":
        // JMdict repeats some French glosses within one sense: keep the first occurrence only.
        if (
          sense &&
          glossLang &&
          value &&
          !sense.glosses.some((g) => g.lang === glossLang && g.text === value)
        )
          sense.glosses.push({ lang: glossLang, text: value });
        glossLang = null;
        break;
      case "sense":
        if (sense && sense.glosses.length > 0) {
          // JMdict: a sense without <pos> uses the previous sense's parts of speech.
          const previous = entry.senses.at(-1);
          if (sense.partsOfSpeech.length === 0 && previous) {
            sense.partsOfSpeech = previous.partsOfSpeech;
          }
          entry.senses.push(sense);
        }
        sense = null;
        break;
      case "entry":
        if (entry.senses.length > 0) done.push(entry);
        entry = null;
        break;
    }
  });

  // An entity reference may be split across chunks: hold back an unterminated "&...".
  let carry = "";
  for await (const chunk of chunks) {
    let data = carry + chunk;
    const amp = data.lastIndexOf("&");
    if (amp !== -1 && !data.includes(";", amp)) {
      carry = data.slice(amp);
      data = data.slice(0, amp);
    } else {
      carry = "";
    }
    parser.write(replaceEntities(data));
    yield* done.splice(0);
  }
  parser.write(replaceEntities(carry));
  parser.close();
  yield* done.splice(0);
}

/**
 * Commonness rank from JMdict priority tags: nfXX (frequency bucket 1–48) when present,
 * otherwise 50 for the "1" lists, 100 for the "2" lists, 1000 when unlisted.
 */
export function rankFromPriorities(priorities: string[]): number {
  let rank = 1000;
  for (const p of priorities) {
    const nf = /^nf(\d\d)$/.exec(p);
    if (nf) rank = Math.min(rank, Number(nf[1]));
    else if (/^(news|ichi|spec|gai)1$/.test(p)) rank = Math.min(rank, 50);
    else if (/^(news|ichi|spec|gai)2$/.test(p)) rank = Math.min(rank, 100);
  }
  return rank;
}
