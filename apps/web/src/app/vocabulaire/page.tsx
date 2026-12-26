import type { Metadata } from "next";
import Link from "next/link";
import { words } from "./argot/argot-data";

export const metadata: Metadata = { title: "Vocabulaire" };

const themes = [
  {
    href: "/vocabulaire/argot",
    ja: "俗語",
    title: "Argot japonais",
    description: "Des mots familiers, avec leur registre et une phrase d'exemple.",
    count: words.length,
  },
];

export default function VocabularyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-3 text-center">
        <p lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          語彙
        </p>
        <h1 className="text-3xl font-semibold">Vocabulaire</h1>
        <p className="mx-auto max-w-xl text-muted">
          Des listes de mots par thème, à parcourir comme un livre.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {themes.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="block h-full rounded-2xl border border-line bg-surface p-5 transition hover:border-accent"
            >
              <span lang="ja" className="font-serif-jp text-3xl font-bold text-accent">
                {t.ja}
              </span>
              <span className="mt-2 block text-lg font-semibold">{t.title}</span>
              <span className="mt-1 block text-sm text-muted">{t.description}</span>
              <span className="mt-3 block text-xs text-muted">{t.count} mots</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
