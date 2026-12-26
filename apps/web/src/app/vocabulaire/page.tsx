import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getLang } from "@/lib/lang";
import { copy, words } from "./argot/argot-data";

export const metadata: Metadata = { title: "Vocabulaire" };

export default function VocabularyPage() {
  return (
    <Suspense fallback={null}>
      <Index />
    </Suspense>
  );
}

async function Index() {
  const t = copy[await getLang()];
  const themes = [
    {
      href: "/vocabulaire/argot",
      ja: "俗語",
      title: t.themeTitle,
      description: t.themeDescription,
      count: words.length,
    },
  ];
  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-3 text-center">
        <p lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          語彙
        </p>
        <h1 className="text-3xl font-semibold">{t.indexTitle}</h1>
        <p className="mx-auto max-w-xl text-muted">{t.indexIntro}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {themes.map((th) => (
          <li key={th.href}>
            <Link
              href={th.href}
              className="block h-full rounded-2xl border border-line bg-surface p-5 transition hover:border-accent"
            >
              <span lang="ja" className="font-serif-jp text-3xl font-bold text-accent">
                {th.ja}
              </span>
              <span className="mt-2 block text-lg font-semibold">{th.title}</span>
              <span className="mt-1 block text-sm text-muted">{th.description}</span>
              <span className="mt-3 block text-xs text-muted">{t.wordCount(th.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
