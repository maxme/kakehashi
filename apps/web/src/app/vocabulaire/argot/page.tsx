import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { entryIdFor } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { copy, words } from "./argot-data";
import { ArgotList } from "./argot-list";

export const metadata: Metadata = { title: "Argot" };

const PER_PAGE = 30;
const PAGES = Math.ceil(words.length / PER_PAGE);

export default function ArgotPage({ searchParams }: PageProps<"/vocabulaire/argot">) {
  return (
    <article className="relative isolate mx-auto max-w-3xl">
      <Suspense fallback={null}>
        <Content searchParams={searchParams} />
      </Suspense>
    </article>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/vocabulaire/argot">, "searchParams">) {
  const { p } = await searchParams;
  const lang = await getLang();
  const t = copy[lang];
  const page = Math.min(
    Math.max(Number.parseInt(typeof p === "string" ? p : "", 10) || 1, 1),
    PAGES,
  );
  const start = (page - 1) * PER_PAGE;
  return (
    <>
      <header className="mb-8 space-y-3 text-center">
        <p className="text-xs font-bold tracking-[0.15em] text-muted uppercase">
          {t.kicker(words.length)}
        </p>
        <h1 lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          俗語
        </h1>
        <p className="mx-auto max-w-xl text-muted">{t.intro}</p>
        <span
          aria-hidden
          className="mx-auto block h-px w-24 bg-gradient-to-r from-transparent via-line to-transparent"
        />
      </header>
      <Words lang={lang} start={start} />
      <nav aria-label={t.page} className="mt-6 flex justify-center gap-2 text-sm">
        {Array.from({ length: PAGES }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={n === 1 ? "/vocabulaire/argot" : `/vocabulaire/argot?p=${n}`}
            aria-current={n === page ? "page" : undefined}
            className={`flex size-9 items-center justify-center rounded-full border border-line ${n === page ? "border-accent bg-accent-soft text-accent" : "text-muted hover:text-ink"}`}
          >
            {n}
          </Link>
        ))}
      </nav>
    </>
  );
}

async function Words({ lang, start }: { lang: "en" | "fr"; start: number }) {
  // One lookup after another: parallel cached queries trip Cache Components' promise check.
  const entryIds: (number | null)[] = [];
  for (const w of words.slice(start, start + PER_PAGE)) {
    entryIds.push(await entryIdFor(w.word, w.reading, lang));
  }
  return <ArgotList entryIds={entryIds} lang={lang} start={start} />;
}
