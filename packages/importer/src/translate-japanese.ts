import { type Db, schema } from "@kakehashi/db";
import { sql } from "drizzle-orm";
import { chunks } from "./chunks";
import { japaneseDefinitions, japaneseSense, sourceHash } from "./machine-translations";
import { WIKTIONARY_ID_BASE } from "./paths";
import type { Candidate, Target } from "./translate";

/**
 * Japanese idioms and proverbs from Wiktionary keep their Japanese definition in a sense without
 * glosses (see load-wiktionary). This turns those definitions into English glosses; French then
 * follows from the English, as for every other entry.
 */
export const JAPANESE_TARGET: Target = {
  lang: "en",
  system: `You translate Japanese idioms and proverbs (慣用句, ことわざ) into English, for a Japanese–English dictionary.

Each entry gives the Japanese word (written form and reading) and its Japanese definition, as one sense with the part of speech "expression". Write the English glosses a good dictionary would give: short equivalents, not explanations.
- For a proverb or idiom with a well-known English equivalent, give that equivalent (雨後の筍 → "mushrooming up").
- Otherwise give a short paraphrase of the meaning (みにくくてもいい → "beauty is in the eye of the beholder").
- Use lower case, no final period, no article unless the English needs one. At most four glosses.
- Return exactly one list of English glosses, for the single sense, for each entry, and every entry id you were given.

Example input:
[{"id":1,"word":"雨後の筍 (うごのたけのこ)","senses":[{"pos":"expression","glosses":["雨の後に筍が次々に生えることから、同じような物事が続々と現れること。"]}]}]

Example answer:
{"entries":[{"id":1,"senses":[["mushrooming up","springing up everywhere"]]}]}

Answer with JSON only: {"entries": [{"id": <id>, "senses": [["...", "..."]]}]}`,
};

/** Wiktionary entries whose Japanese definition has no English translation yet (or a stale one). */
export async function findJapaneseCandidates(
  db: Db,
  { limit, redo = false }: { limit?: number; redo?: boolean },
): Promise<Candidate[]> {
  const rows = await db.execute<{ id: number; headword: string | null; reading: string }>(sql`
    SELECT e.id,
      (SELECT k.text FROM entry_kanji k WHERE k.entry_id = e.id ORDER BY k.position LIMIT 1) AS headword,
      (SELECT r.text FROM entry_readings r WHERE r.entry_id = e.id ORDER BY r.position LIMIT 1) AS reading
    FROM entries e
    WHERE e.id >= ${WIKTIONARY_ID_BASE}
      AND NOT EXISTS (SELECT 1 FROM glosses g WHERE g.entry_id = e.id AND g.lang = 'en' AND NOT g.machine)
    ORDER BY e.id`);
  const definitions = await japaneseDefinitions(
    db,
    rows.map((r) => r.id),
  );
  const existing = new Map(
    (
      await db
        .select({
          entryId: schema.entryTranslations.entryId,
          hash: schema.entryTranslations.sourceHash,
        })
        .from(schema.entryTranslations)
        .where(sql`${schema.entryTranslations.lang} = 'en'`)
    ).map((r) => [r.entryId, r.hash]),
  );

  const candidates: Candidate[] = [];
  for (const r of rows) {
    const definition = definitions.get(r.id);
    if (!definition) continue;
    const senses = japaneseSense(definition);
    const hash = sourceHash(senses);
    if (!redo && existing.get(r.id) === hash) continue;
    candidates.push({
      id: r.id,
      headword: r.headword ?? r.reading,
      reading: r.reading,
      senses,
      hash,
    });
    if (limit !== undefined && candidates.length >= limit) break;
  }
  return candidates;
}
