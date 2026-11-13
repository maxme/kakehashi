import { type FuriganaSegment, katakanaToHiragana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { chunks } from "./chunks";

export interface FuriganaWord {
  kanji: string;
  /** Hiragana, as the entries store readings. */
  reading: string;
  segments: FuriganaSegment[];
}

/**
 * One line of JmdictFurigana: `kanji|kana|furigana`, where the furigana is a `;`-separated list
 * of `start(-end):kana` ranges of kanji positions (a single position when there is no end).
 * Positions not listed are kana written in the word (okurigana).
 * Example: 中途半端|ちゅうとはんぱ|0:ちゅう;1:と;2:はん;3:ぱ, and 大人|おとな|0-1:おとな.
 */
export function parseFuriganaLine(line: string): FuriganaWord | null {
  const [kanji, kana, ranges] = line.split("|");
  if (!kanji || !kana || ranges === undefined) return null;
  const chars = [...kanji];
  const groups: { from: number; to: number; reading: string }[] = [];
  for (const item of ranges.split(";")) {
    const match = /^(\d+)(?:-(\d+))?:(.+)$/.exec(item);
    if (!match) return null;
    const from = Number(match[1]);
    const to = match[2] === undefined ? from : Number(match[2]);
    if (to < from || to >= chars.length) return null;
    groups.push({ from, to, reading: match[3] ?? "" });
  }
  groups.sort((a, b) => a.from - b.from);

  const segments: FuriganaSegment[] = [];
  let plain = "";
  let i = 0;
  for (const group of groups) {
    if (group.from < i) return null; // overlapping ranges
    plain += chars.slice(i, group.from).join("");
    if (plain) segments.push({ text: plain });
    plain = "";
    segments.push({ text: chars.slice(group.from, group.to + 1).join(""), reading: group.reading });
    i = group.to + 1;
  }
  plain += chars.slice(i).join("");
  if (plain) segments.push({ text: plain });
  return { kanji, reading: katakanaToHiragana(kana), segments };
}

/**
 * Loads the furigana of every word, replacing the earlier load. A word and reading pair listed
 * twice keeps its first split.
 */
export async function loadFurigana(db: Db, lines: AsyncIterable<string>): Promise<number> {
  await db.delete(schema.wordFurigana);
  let count = 0;
  let batch: FuriganaWord[] = [];
  const flush = async () => {
    for (const rows of chunks(batch)) {
      await db.insert(schema.wordFurigana).values(rows).onConflictDoNothing();
    }
    count += batch.length;
    batch = [];
  };
  for await (const line of lines) {
    const word = parseFuriganaLine(line);
    if (!word) continue;
    batch.push(word);
    if (batch.length >= 2000) await flush();
  }
  await flush();
  return count;
}
