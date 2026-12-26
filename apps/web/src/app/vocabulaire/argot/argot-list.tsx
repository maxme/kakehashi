"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useState } from "react";
import { SaveToLists } from "@/components/save-to-lists";
import { copy, registerLabels, words } from "./argot-data";

/** The word list: readings can be hidden, and each word links to its dictionary entry. */
export function ArgotList({ entryIds, lang }: { entryIds: (number | null)[]; lang: Lang }) {
  const [showReadings, setShowReadings] = useState(true);
  const t = copy[lang];

  return (
    <>
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          aria-pressed={!showReadings}
          onClick={() => setShowReadings((v) => !v)}
          className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm text-muted transition hover:text-ink"
        >
          {showReadings ? t.hideReadings : t.showReadings}
        </button>
      </div>

      <ol className="divide-y divide-line">
        {words.map((w, i) => {
          const entryId = entryIds[i] ?? null;
          const text = w[lang];
          return (
            <li key={w.word} className="grid gap-4 py-8 sm:grid-cols-[13rem_1fr] sm:gap-8">
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-[0.15em] text-muted">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 lang="ja" className="font-serif-jp text-4xl font-bold">
                  {w.word}
                </h2>
                <p lang="ja" className={`text-sm text-muted ${showReadings ? "" : "hidden"}`}>
                  {w.reading}
                </p>
              </div>
              <div className="space-y-3">
                <ul className="flex flex-wrap gap-2">
                  {w.registers.map((r) => (
                    <li
                      key={r}
                      className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted"
                    >
                      {registerLabels[r][lang]}
                    </li>
                  ))}
                </ul>
                <p className="text-lg font-semibold text-accent">{text.meaning}</p>
                <p className="leading-relaxed text-ink/80">{text.note}</p>
                <blockquote className="border-l-2 border-accent-2 pl-4">
                  <p lang="ja" className="font-serif-jp text-lg">
                    {text.example[0]}
                  </p>
                  <p className="mt-1 text-sm text-muted">{text.example[1]}</p>
                </blockquote>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                  <Link
                    href={
                      entryId
                        ? `/search?q=${encodeURIComponent(w.reading)}&id=${entryId}`
                        : `/search?q=${encodeURIComponent(w.reading)}`
                    }
                    className="text-accent hover:underline"
                  >
                    {t.seeDictionary}
                  </Link>
                  {entryId && <SaveToLists entryId={entryId} lang={lang} />}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
