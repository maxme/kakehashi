import { furiganaSegments, type Lang } from "@kakehashi/core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { entryIdFor } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { copy, registerLabels } from "../slang/argot-data";
import { getTheme, themes } from "../themes";
import type { Theme } from "../themes/types";
import { type ThemeGroup, ThemeList } from "./theme-list";

export function generateStaticParams() {
  return themes.map((t) => ({ theme: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/explore/[theme]">): Promise<Metadata> {
  const { theme } = await params;
  return { title: getTheme(theme)?.title.en ?? "Explorer" };
}

export default function ThemePage({ params, searchParams }: PageProps<"/explore/[theme]">) {
  return (
    <article className="relative isolate mx-auto max-w-4xl">
      <Suspense fallback={null}>
        <Content params={params} searchParams={searchParams} />
      </Suspense>
    </article>
  );
}

async function Content({
  params,
  searchParams,
}: Pick<PageProps<"/explore/[theme]">, "params" | "searchParams">) {
  const { theme: slug } = await params;
  const theme = getTheme(slug);
  if (!theme) notFound();
  const { p } = await searchParams;
  const lang = await getLang();
  const t = copy[lang];
  const page = Math.min(
    Math.max(Number.parseInt(typeof p === "string" ? p : "", 10) || 1, 1),
    theme.pages.length,
  );
  const groups = await buildGroups(theme, theme.pages[page - 1] ?? [], lang);
  const base = `/explore/${theme.slug}`;
  return (
    <>
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 lang="ja" className="font-serif-jp text-2xl font-bold text-accent">
          {theme.heading}{" "}
          <span className="font-sans text-sm font-normal text-muted">
            {t.wordCount(theme.words.length)}
          </span>
        </h1>
        <p className="max-w-2xl text-xs text-muted">{theme.intro[lang]}</p>
      </header>
      <ThemeList groups={groups} lang={lang} />
      {theme.pages.length > 1 && (
        <nav aria-label={t.page} className="mt-6 flex justify-center gap-2 text-sm">
          {theme.pages.map((_, i) => {
            const n = i + 1;
            return (
              <Link
                key={n}
                href={n === 1 ? base : `${base}?p=${n}`}
                aria-current={n === page ? "page" : undefined}
                className={`flex size-9 items-center justify-center rounded-full border border-line ${n === page ? "border-accent bg-accent-soft text-accent" : "text-muted hover:text-ink"}`}
              >
                {n}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}

/** The chapters of one page, each with its words; lookups run one after another (see entryIdFor). */
async function buildGroups(
  theme: Theme,
  chapterIds: readonly number[],
  lang: Lang,
): Promise<ThemeGroup[]> {
  const groups: ThemeGroup[] = [];
  for (const c of theme.chapters.filter((ch) => chapterIds.includes(ch.id))) {
    const items = [];
    for (const [i, w] of theme.words.entries()) {
      if (w.chapter !== c.id) continue;
      const entryId = await entryIdFor(w.word, w.reading, lang);
      const text = w[lang];
      const example: [string, string] = [text.example[0] ?? "", text.example[1] ?? ""];
      items.push({
        n: i + 1,
        word: w.word,
        reading: w.reading,
        registers: (w.registers ?? []).map((r) => registerLabels[r][lang]),
        meaning: text.meaning,
        note: text.note,
        example,
        wordSegments: furiganaSegments(w.word, w.reading) ?? [{ text: w.word }],
        exampleSegments: furiganaSegments(example[0], w.exampleReading) ?? [{ text: example[0] }],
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
