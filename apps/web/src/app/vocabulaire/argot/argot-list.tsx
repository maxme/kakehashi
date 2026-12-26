"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useState } from "react";
import { SaveToLists } from "@/components/save-to-lists";
import { copy, registerLabels, words } from "./argot-data";

/** An open book: the dictionary. */
function BookIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4 fill-none stroke-current stroke-2"
      strokeLinejoin="round"
    >
      <path d="M12 6c-1.5-1.3-3.6-2-6-2H3v14h3c2.4 0 4.5.7 6 2 1.5-1.3 3.6-2 6-2h3V4h-3c-2.4 0-4.5.7-6 2zM12 6v14" />
    </svg>
  );
}

/** The word list: readings can be hidden, and each word links to its dictionary entry. */
export function ArgotList({
  entryIds,
  lang,
  start,
}: {
  /** The dictionary entry of each word on this page, in order. */
  entryIds: (number | null)[];
  lang: Lang;
  /** Position of the page's first word in the whole list. */
  start: number;
}) {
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
        {words.slice(start, start + entryIds.length).map((w, i) => {
          const entryId = entryIds[i] ?? null;
          const text = w[lang];
          return (
            <li key={w.word} className="grid gap-4 py-8 sm:grid-cols-[13rem_1fr] sm:gap-8">
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-[0.15em] text-muted">
                  {String(start + i + 1).padStart(2, "0")}
                </p>
                <h2 lang="ja" className="font-serif-jp text-4xl font-bold">
                  {w.word}
                </h2>
                <p lang="ja" className={`text-sm text-muted ${showReadings ? "" : "hidden"}`}>
                  {w.reading}
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={
                        entryId
                          ? `/search?q=${encodeURIComponent(w.reading)}&id=${entryId}`
                          : `/search?q=${encodeURIComponent(w.reading)}`
                      }
                      aria-label={t.seeDictionary}
                      title={t.seeDictionary}
                      className="flex size-8 items-center justify-center rounded-full border border-line text-muted hover:text-accent"
                    >
                      <BookIcon />
                    </Link>
                    {entryId && <SaveToLists entryId={entryId} lang={lang} compact />}
                  </div>
                </div>
                <p className="text-lg font-semibold text-accent">{text.meaning}</p>
                <p className="leading-relaxed text-ink/80">{text.note}</p>
                <blockquote className="border-l-2 border-accent-2 pl-4">
                  <p lang="ja" className="font-serif-jp text-lg">
                    {text.example[0]}
                  </p>
                  <p className="mt-1 text-sm text-muted">{text.example[1]}</p>
                </blockquote>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
