import { furiganaSegments } from "@kakehashi/core";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { entryIdFor } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { chapters, copy, pages, registerLabels, words } from "./argot-data";
import { type ArgotGroup, ArgotList } from "./argot-list";

export const metadata: Metadata = { title: "Argot" };

export default function ArgotPage({ searchParams }: PageProps<"/explore/slang">) {
  return (
    <article className="relative isolate mx-auto max-w-4xl">
      <Suspense fallback={null}>
        <Content searchParams={searchParams} />
      </Suspense>
    </article>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/explore/slang">, "searchParams">) {
  const { p } = await searchParams;
  const lang = await getLang();
  const t = copy[lang];
  const page = Math.min(
    Math.max(Number.parseInt(typeof p === "string" ? p : "", 10) || 1, 1),
    pages.length,
  );
  const groups = await buildGroups(pages[page - 1] ?? [], lang);
  return (
    <>
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 lang="ja" className="font-serif-jp text-2xl font-bold text-accent">
          俗語{" "}
          <span className="font-sans text-sm font-normal text-muted">{t.kicker(words.length)}</span>
        </h1>
        <p className="max-w-2xl text-xs text-muted">{t.intro}</p>
      </header>
      <ArgotList groups={groups} lang={lang} />
      <nav aria-label={t.page} className="mt-6 flex justify-center gap-2 text-sm">
        {pages.map((_, i) => {
          const n = i + 1;
          return (
            <Link
              key={n}
              href={n === 1 ? "/explore/slang" : `/explore/slang?p=${n}`}
              aria-current={n === page ? "page" : undefined}
              className={`flex size-9 items-center justify-center rounded-full border border-line ${n === page ? "border-accent bg-accent-soft text-accent" : "text-muted hover:text-ink"}`}
            >
              {n}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/** The chapters of one page, each with its words; lookups run one after another (see entryIdFor). */
async function buildGroups(
  chapterIds: readonly number[],
  lang: "en" | "fr",
): Promise<ArgotGroup[]> {
  const groups: ArgotGroup[] = [];
  for (const c of chapters.filter((ch) => chapterIds.includes(ch.id))) {
    const items = [];
    for (const [i, w] of words.entries()) {
      if (w.chapter !== c.id) continue;
      const entryId = await entryIdFor(w.word, w.reading, lang);
      items.push({
        n: i + 1,
        word: w.word,
        reading: w.reading,
        registers: w.registers.map((r) => registerLabels[r][lang]),
        meaning: w[lang].meaning,
        note: w[lang].note,
        example: w[lang].example,
        wordSegments: furiganaSegments(w.word, w.reading) ?? [{ text: w.word }],
        exampleSegments: furiganaSegments(w[lang].example[0], w.exampleReading) ?? [
          { text: w[lang].example[0] },
        ],
        entryId,
        dictionaryHref: entryId
          ? `/search?q=${encodeURIComponent(w.reading)}&id=${entryId}`
          : `/search?q=${encodeURIComponent(w.reading)}`,
      });
    }
    groups.push({ id: c.id, title: c.title[lang], intro: c.intro[lang], items });
  }
  return groups;
}
