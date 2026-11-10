export interface IndexWord {
  /** Dictionary form as written in JMdict (kanji or kana). */
  headword: string;
  /** Reading, given when the headword alone is ambiguous. */
  reading: string | null;
  /** Checked as a good example of this word (`~`). */
  verified: boolean;
}

export interface IndexedSentence {
  jpnId: number;
  engId: number;
  words: IndexWord[];
}

// headword(reading)[sense]{form in sentence}~
const WORD = /^([^([{~]+)(?:\(([^)]+)\))?(?:\[\d+\])?(?:\{[^}]*\})?(~)?$/;

/** Parses one line of Tatoeba's jpn_indices.csv ("B index"). */
export function parseIndexLine(line: string): IndexedSentence | null {
  const [jpnId, engId, bLine] = line.split("\t");
  if (!jpnId || !engId || !bLine) return null;
  const words: IndexWord[] = [];
  for (const token of bLine.trim().split(/\s+/)) {
    const m = WORD.exec(token);
    if (m?.[1]) words.push({ headword: m[1], reading: m[2] ?? null, verified: m[3] === "~" });
  }
  return { jpnId: Number(jpnId), engId: Number(engId), words };
}

/** Parses "id<TAB>lang<TAB>text" sentence lines, keeping only the wanted ids. */
export async function readSentences(
  lines: AsyncIterable<string>,
  wanted: Set<number>,
): Promise<Map<number, string>> {
  const texts = new Map<number, string>();
  for await (const line of lines) {
    const [id, , text] = line.split("\t");
    const n = Number(id);
    if (text && wanted.has(n)) texts.set(n, text);
  }
  return texts;
}

/** Parses "fromId<TAB>toId" link lines into the first linked id per wanted source id. */
export async function readLinks(
  lines: AsyncIterable<string>,
  wanted: Set<number>,
): Promise<Map<number, number>> {
  const links = new Map<number, number>();
  for await (const line of lines) {
    const [from, to] = line.split("\t").map(Number);
    if (from !== undefined && to !== undefined && wanted.has(from) && !links.has(from)) {
      links.set(from, to);
    }
  }
  return links;
}
