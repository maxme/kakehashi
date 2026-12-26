import type { Metadata } from "next";
import { Suspense } from "react";
import { search } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { words } from "./argot-data";
import { ArgotList } from "./argot-list";

export const metadata: Metadata = { title: "Argot" };

export default function ArgotPage() {
  return (
    <article className="relative isolate mx-auto max-w-3xl">
      <header className="mb-8 space-y-3 text-center">
        <p className="text-xs font-bold tracking-[0.15em] text-muted uppercase">
          Argot japonais · {words.length} mots
        </p>
        <h1 lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          俗語
        </h1>
        <p className="mx-auto max-w-xl text-muted">
          Des mots familiers, qu'on entend dans la rue, à la télévision et dans les mangas. À
          employer entre amis, pas au travail ni avec des inconnus.
        </p>
        <span
          aria-hidden
          className="mx-auto block h-px w-24 bg-gradient-to-r from-transparent via-line to-transparent"
        />
      </header>
      <Suspense fallback={null}>
        <Words />
      </Suspense>
    </article>
  );
}

async function Words() {
  const lang = await getLang();
  const entryIds = await Promise.all(words.map((w) => findEntryId(w.word, w.reading, lang)));
  return <ArgotList entryIds={entryIds} lang={lang} />;
}

/**
 * The dictionary entry for a word: the best-ranked result that has the word's written form or its
 * reading. Katakana words are often listed under the katakana reading, so both forms are tried.
 */
async function findEntryId(word: string, reading: string, lang: "en" | "fr") {
  const forms = [word, reading];
  for (const query of [reading, word]) {
    const { results } = await search(query, lang);
    const match = results.find((r) =>
      forms.some((f) => r.kanji.includes(f) || r.readings.includes(f)),
    );
    if (match) return match.id;
  }
  return null;
}
