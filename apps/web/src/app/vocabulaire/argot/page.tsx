import type { Metadata } from "next";
import { Suspense } from "react";
import { entryIdFor } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { copy, words } from "./argot-data";
import { ArgotList } from "./argot-list";

export const metadata: Metadata = { title: "Argot" };

export default function ArgotPage() {
  return (
    <article className="relative isolate mx-auto max-w-3xl">
      <Suspense fallback={null}>
        <Content />
      </Suspense>
    </article>
  );
}

async function Content() {
  const lang = await getLang();
  const t = copy[lang];
  return (
    <>
      <header className="mb-8 space-y-3 text-center">
        <p className="text-xs font-bold tracking-[0.15em] text-muted uppercase">{t.kicker}</p>
        <h1 lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          俗語
        </h1>
        <p className="mx-auto max-w-xl text-muted">{t.intro}</p>
        <span
          aria-hidden
          className="mx-auto block h-px w-24 bg-gradient-to-r from-transparent via-line to-transparent"
        />
      </header>
      <Words lang={lang} />
    </>
  );
}

async function Words({ lang }: { lang: "en" | "fr" }) {
  // One lookup after another: parallel cached queries trip Cache Components' promise check.
  const entryIds: (number | null)[] = [];
  for (const w of words) entryIds.push(await entryIdFor(w.word, w.reading, lang));
  return <ArgotList entryIds={entryIds} lang={lang} />;
}
