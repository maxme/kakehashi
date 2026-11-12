import { hasKanji, katakanaToHiragana } from "@kakehashi/core";
import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { chunks } from "./chunks";
import { type IndexedSentence, parseIndexLine, readLinks, readSentences } from "./tatoeba";

export interface TatoebaFiles {
  /** Lines of jpn_indices.csv. */
  index: AsyncIterable<string>;
  jpn: AsyncIterable<string>;
  eng: AsyncIterable<string>;
  fra: AsyncIterable<string>;
  /** Lines of jpn-fra_links.tsv. */
  jpnFraLinks: AsyncIterable<string>;
  /** Lines of eng-fra_links.tsv, for French reached through the English translation. */
  engFraLinks: AsyncIterable<string>;
}

/**
 * Loads Tatoeba sentences that appear in the B index, with English and French
 * translations, and links them to dictionary entries. Requires JMdict to be loaded.
 * French comes from a direct translation of the Japanese sentence when there is one,
 * otherwise from a French translation of its English translation.
 */
export async function loadSentences(db: Db, files: TatoebaFiles): Promise<number> {
  const indexed = new Map<number, IndexedSentence>();
  for await (const line of files.index) {
    const s = parseIndexLine(line);
    if (s) indexed.set(s.jpnId, s);
  }
  const jpnIds = new Set(indexed.keys());
  const japanese = await readSentences(files.jpn, jpnIds);
  const fraLinks = await readLinks(files.jpnFraLinks, jpnIds);
  const engIds = new Set([...indexed.values()].map((s) => s.engId));
  const english = await readSentences(files.eng, engIds);
  const engFraLinks = await readLinks(files.engFraLinks, engIds);
  const french = await readSentences(
    files.fra,
    new Set([...fraLinks.values(), ...engFraLinks.values()]),
  );

  const sentenceRows = [...indexed.values()].flatMap((s) => {
    const ja = japanese.get(s.jpnId);
    if (!ja) return [];
    const fraId = fraLinks.get(s.jpnId) ?? engFraLinks.get(s.engId);
    return [
      {
        id: s.jpnId,
        ja,
        en: english.get(s.engId) ?? null,
        fr: fraId === undefined ? null : (french.get(fraId) ?? null),
      },
    ];
  });
  const loaded = new Set(sentenceRows.map((r) => r.id));
  const wordRows = [...indexed.values()].flatMap((s) =>
    loaded.has(s.jpnId)
      ? s.words.map((w) => ({
          sentenceId: s.jpnId,
          headword: w.headword,
          reading: w.reading && katakanaToHiragana(w.reading),
          verified: w.verified,
        }))
      : [],
  );

  await db.transaction(async (tx) => {
    await tx.execute(sql`TRUNCATE entry_sentences, sentences`);
    for (const rows of chunks(sentenceRows)) await tx.insert(schema.sentences).values(rows);

    await tx.execute(sql`
      CREATE TEMP TABLE sentence_words (
        word_id serial, sentence_id integer, headword text, reading text, verified boolean, kana boolean
      ) ON COMMIT DROP`);
    for (const rows of chunks(wordRows)) {
      await tx.execute(
        sql`INSERT INTO sentence_words (sentence_id, headword, reading, verified, kana) VALUES ${sql.join(
          rows.map(
            (r) =>
              sql`(${r.sentenceId}, ${r.headword}, ${r.reading}, ${r.verified}, ${!hasKanji(r.headword)})`,
          ),
          sql`, `,
        )}`,
      );
    }
    // A kanji headword matches entries with that form (and that reading, when given).
    // A kana headword matches entries read that way only if they are written in kana:
    // no kanji form, or usually written in kana ("uk"), so する does not match 刷る.
    // A kana word that still matches several entries (ハム: ham or hum) is linked only to the
    // most common one, and not at all when several are equally common (ビート: beet or beat):
    // the index does not say which one the sentence uses. (Ambiguous kanji words usually come
    // with a reading in the index, so they are kept as they are.)
    await tx.execute(sql`
      WITH matches AS (
        SELECT w.word_id, w.kana, k.entry_id, w.sentence_id, w.verified
        FROM sentence_words w JOIN entry_kanji k ON k.text = w.headword
        WHERE w.reading IS NULL OR EXISTS (
          SELECT 1 FROM entry_readings r WHERE r.entry_id = k.entry_id AND r.hiragana = w.reading)
        UNION
        SELECT w.word_id, w.kana, r.entry_id, w.sentence_id, w.verified
        FROM sentence_words w JOIN entry_readings r ON r.text = w.headword
        WHERE NOT EXISTS (SELECT 1 FROM entry_kanji k WHERE k.entry_id = r.entry_id)
           OR EXISTS (SELECT 1 FROM senses s WHERE s.entry_id = r.entry_id AND 'uk' = ANY(s.misc))
      ),
      best AS (
        SELECT m.word_id, min(e.rank) AS rank
        FROM matches m JOIN entries e ON e.id = m.entry_id
        WHERE m.kana GROUP BY m.word_id
      ),
      kept AS (
        SELECT m.* FROM matches m
          JOIN entries e ON e.id = m.entry_id
          LEFT JOIN best b ON b.word_id = m.word_id
        WHERE NOT m.kana OR e.rank = b.rank
      ),
      unambiguous AS (
        SELECT word_id FROM kept
        GROUP BY word_id, kana HAVING NOT kana OR count(DISTINCT entry_id) = 1
      )
      INSERT INTO entry_sentences (entry_id, sentence_id, verified)
      SELECT entry_id, sentence_id, bool_or(verified)
      FROM kept
      WHERE word_id IN (SELECT word_id FROM unambiguous)
      GROUP BY entry_id, sentence_id`);
  });
  return sentenceRows.length;
}
