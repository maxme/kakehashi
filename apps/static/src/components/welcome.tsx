"use client";

import { pickSearchExamples, SEARCH_EXAMPLES } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang";
import { SplitView } from "./split-view";

const COUNT = 8;

/** What the app shows before anything is searched: example searches and a short guide. */
export function Welcome() {
  return <SplitView sidebar={<Examples />} detail={<Guide />} />;
}

/** Example searches, drawn at random after mount (so the first render matches the server's); the sidebar when nothing is searched. */
export function Examples() {
  const m = messages(useLang());
  const [picks, setPicks] = useState<readonly (typeof SEARCH_EXAMPLES)[number][] | null>(null);
  useEffect(() => {
    setPicks(pickSearchExamples(SEARCH_EXAMPLES, COUNT));
  }, []);
  return (
    <>
      <p className="mb-4 text-sm text-muted">{m.tryASearch}</p>
      <ul className="space-y-2">
        {picks
          ? picks.map((e) => (
              <li key={e.q}>
                <Link
                  href={`/search?q=${encodeURIComponent(e.q)}`}
                  className="group flex items-baseline justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-accent/40"
                >
                  <span className="text-lg font-medium group-hover:text-accent">{e.q}</span>
                  <span className="text-xs text-muted">{m.examples[e.note]}</span>
                </Link>
              </li>
            ))
          : Array.from({ length: COUNT }, (_, i) => (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never reorder
                key={i}
                aria-hidden
                className="h-14 rounded-2xl border border-line bg-surface"
              />
            ))}
      </ul>
    </>
  );
}

/** How to search; shown beside the examples and when a search finds nothing. */
export function Guide() {
  const m = messages(useLang());
  return (
    <div className="space-y-8">
      <div>
        <p lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          架け橋
        </p>
        <p className="mt-3 max-w-prose text-lg">{m.guideTagline}</p>
      </div>
      <ul className="max-w-prose space-y-3 break-keep text-muted">
        <li>
          <span className="font-medium text-ink">{m.guideType}</span> {m.guideTypeText}
        </li>
        <li>
          <span className="font-medium text-ink">{m.guideTypos}</span> {m.guideTyposText}
        </li>
        <li>
          <span className="font-medium text-ink">{m.guideKanji}</span> {m.guideKanjiText}
        </li>
        <li>
          <span className="font-medium text-ink">{m.guideFrench}</span> {m.guideFrenchText}
        </li>
      </ul>
      <p className="text-sm text-muted">
        {m.guideShortcutBefore} <kbd className="rounded border border-line px-1.5 text-xs">/</kbd>{" "}
        {m.guideShortcutOr} <kbd className="rounded border border-line px-1.5 text-xs">⌘K</kbd>{" "}
        {m.guideShortcutAfter}
      </p>
      <Link href="/licenses" className="text-sm text-accent hover:underline">
        {m.licenses.link}
      </Link>
    </div>
  );
}
