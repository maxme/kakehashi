/**
 * Japanese idioms and proverbs from ja.wiktionary (CC BY-SA). A page becomes an entry when
 * its Japanese section is marked as an idiom or proverb. Definitions are in Japanese; English
 * and French come from the page's translation lines, when it has them.
 */

export type WiktionaryEntry = {
  /** Page title: the written form (may be kana only). */
  title: string;
  /** Reading in hiragana. */
  reading: string;
  /** Japanese definitions, in order. */
  definitions: string[];
  en: string[];
  fr: string[];
};

const IDIOM_HEADING = /^={3,4}\s*(慣用句|ことわざ|\{\{idiom\}\}|\{\{proverb\}\})\s*={3,4}\s*$/m;
const IDIOM_CATEGORY = /\[\[Category:(\{\{ja\}\}|日本語)[ _](ことわざ|慣用句|\{\{idiom\}\})/i;
const JA_HEADING = /^==\s*(\{\{ja\}\}|\{\{L\|ja\}\}|日本語)\s*==\s*$/m;
const LANGUAGE_HEADING = /^==[^=].*==\s*$/m;

const KANA = "\\u3041-\\u309F\\u30A0-\\u30FFー・";
const KANJI = "一-龯々〆ヵヶ";

/** Plain text of a wikitext fragment: links and emphasis removed, readings kept. */
export function plainText(wiki: string): string {
  let text = wiki
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/\[\[(?:カテゴリ|Category):[^\]]*\]\]/gi, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "");
  // Templates whose text is shown: ふりがな|表記|よみ and おくりがな2|漢字|読み|送り|語.
  for (let i = 0; i < 5; i++) {
    text = text
      .replace(/\{\{ふりがな\|([^{}|]*)\|[^{}]*\}\}/g, "$1")
      .replace(/\{\{おくりがな2\|([^{}|]*)\|[^{}|]*\|([^{}|]*)\|[^{}]*\}\}/g, "$1$2")
      .replace(/\{\{[^{}]*\}\}/g, "");
  }
  return decodeEntities(text).replace(/\s+/g, " ").trim();
}

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function katakanaToHiraganaText(s: string): string {
  return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/**
 * Reading of an okurigana template: 明|あ|るい|あかるい shows 明る and reads あかるい. The full
 * reading (last argument) is used when it ends in the okurigana; otherwise reading + okurigana.
 */
function okuriReading(reading: string, okuri: string, full: string): string {
  if (okuri && full.endsWith(okuri) && full.length > okuri.length) {
    return full.slice(0, -okuri.length) + okuri;
  }
  return reading + okuri;
}

/**
 * Hiragana reading of the headword. A （…） at the end of the headword line gives it. Otherwise
 * the line is read piece by piece: furigana and okurigana templates, a kanji group followed by
 * its （…） reading, and kana. Null when some kanji has no reading.
 */
function readingOf(section: string, title: string): string | null {
  const head = section.split("\n").slice(0, 8);
  const line = head.find((l) => /'''|\{\{(ふりがな|おくりがな2)|（/.test(l));
  if (line === undefined) {
    // A kana-only title is its own reading.
    return /^[ぁ-ゟ゠-ヿー]+$/.test(title) ? katakanaToHiraganaText(title) : null;
  }
  const clean = line.replace(/'{2,}/g, "").replace(/\s+/g, "");
  const atEnd = new RegExp(`（([${KANA}]+)）$`).exec(clean)?.[1];
  if (atEnd) return katakanaToHiraganaText(atEnd);

  const spelled = clean
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\{\{おくりがな2\|[^{}|]*\|([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}\}/g, (_, r, o, f) =>
      okuriReading(r, o, f),
    )
    .replace(/\{\{ふりがな\|[^{}|]*\|([^{}|]*)(?:\|[^{}]*)?\}\}/g, "$1")
    .replace(new RegExp(`[${KANJI}]*（([^）]*)）`, "g"), "$1");
  if (new RegExp(`[${KANJI}（）{}\\[\\]]`).test(spelled)) return null;
  return new RegExp(`^[${KANA}]+$`).test(spelled) ? katakanaToHiraganaText(spelled) : null;
}

/** Definitions: numbered lines of the section, not examples (#*) nor cross-references. */
function definitionsOf(section: string): string[] {
  const out: string[] = [];
  for (const line of section.split("\n")) {
    const m = /^#(?![*:#])\s*(.*)$/.exec(line);
    if (!m) continue;
    const body = m[1] ?? "";
    // Cross-references ("…を参照", alternative forms) are not definitions.
    if (/\{\{alt form/.test(body) || /を参照/.test(body)) continue;
    const text = plainText(body);
    if (text) out.push(text);
  }
  return out;
}

/** Glosses from the translation lines (en, fr) of the page. */
export function translationsOf(text: string): { en: string[]; fr: string[] } {
  const found = { en: [] as string[], fr: [] as string[] };
  for (const line of text.split("\n")) {
    const m = /^\*\s*\{\{(en|fr)\}\}:\s*(.*)$/.exec(line);
    if (!m) continue;
    const lang = m[1] as "en" | "fr";
    const body = m[2] ?? "";
    const glosses = [
      ...[...body.matchAll(/\{\{t\+?\|(?:en|fr)\|([^|}]+)/g)].map((x) => x[1] ?? ""),
      ...[...body.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)].map((x) => x[1] ?? ""),
    ];
    for (const g of glosses.map((g) => decodeEntities(g).trim())) {
      if (g && !found[lang].includes(g)) found[lang].push(g);
    }
  }
  return found;
}

/** The entry of one dump page, or null when it is not a Japanese idiom or proverb. */
export function parseWiktionaryPage(title: string, text: string): WiktionaryEntry | null {
  const ja = JA_HEADING.exec(text);
  if (!ja) return null;
  const rest = text.slice(ja.index + ja[0].length);
  const next = LANGUAGE_HEADING.exec(rest);
  const section = next ? rest.slice(0, next.index) : rest;
  if (!IDIOM_HEADING.test(section) && !IDIOM_CATEGORY.test(text)) return null;

  const reading = readingOf(section, title);
  const definitions = definitionsOf(section);
  if (!reading || definitions.length === 0) return null;
  const { en, fr } = translationsOf(text);
  return { title, reading, definitions, en, fr };
}

/**
 * Pages of a MediaWiki XML dump, one `<page>` element at a time: title, namespace and text.
 * Only namespace 0 (articles) is yielded.
 */
export async function* dumpPages(
  chunks: AsyncIterable<string>,
): AsyncGenerator<{ title: string; text: string }> {
  let buffer = "";
  for await (const chunk of chunks) {
    buffer += chunk;
    let start = buffer.indexOf("<page>");
    while (start !== -1) {
      const end = buffer.indexOf("</page>", start);
      if (end === -1) break;
      const block = buffer.slice(start, end + "</page>".length);
      buffer = buffer.slice(end + "</page>".length);
      const title = /<title>([\s\S]*?)<\/title>/.exec(block)?.[1] ?? "";
      const ns = /<ns>(\d+)<\/ns>/.exec(block)?.[1];
      const body = /<text[^>]*>([\s\S]*?)<\/text>/.exec(block)?.[1] ?? "";
      if (ns === "0") yield { title: decodeEntities(title), text: decodeEntities(body) };
      start = buffer.indexOf("<page>");
    }
  }
}

/** Idiom and proverb entries of a dump, in page order. */
export async function* parseWiktionaryDump(
  chunks: AsyncIterable<string>,
): AsyncGenerator<WiktionaryEntry> {
  for await (const page of dumpPages(chunks)) {
    const entry = parseWiktionaryPage(page.title, page.text);
    if (entry) yield entry;
  }
}

/**
 * Whether a Wiktionary entry is a word JMdict already has: the same written form, or, for a
 * kana-only title, the same reading. JMdict's entry (with its English meanings) is kept instead.
 */
export function duplicatesJmdict(
  entry: Pick<WiktionaryEntry, "title" | "reading">,
  known: { kanji: Set<string>; kana: Set<string> },
): boolean {
  if (known.kanji.has(entry.title)) return true;
  const kanaOnly = !/[一-鿿々〆ヵヶ]/.test(entry.title);
  return kanaOnly && known.kana.has(entry.reading);
}
