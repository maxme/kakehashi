"use client";

import { type Lang, pickSearchExamples, SEARCH_EXAMPLES } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";

const COUNT = 8;

/**
 * Example searches, drawn at random after mount so that the first render matches the server's
 * (placeholders until then).
 */
export function RandomExamples({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const [picks, setPicks] = useState<readonly (typeof SEARCH_EXAMPLES)[number][] | null>(null);
  useEffect(() => {
    setPicks(pickSearchExamples(SEARCH_EXAMPLES, COUNT));
  }, []);
  return (
    <ul className="space-y-2">
      {picks
        ? picks.map((e) => (
            <li key={e.q}>
              <Link
                href={`/search?q=${encodeURIComponent(e.q)}`}
                className="group flex items-baseline justify-between gap-3 rounded-2xl bg-surface p-4 shadow-(--shadow-card) transition hover:-translate-y-px hover:shadow-(--shadow-lift)"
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
              className="h-14 rounded-2xl bg-surface shadow-(--shadow-card)"
            />
          ))}
    </ul>
  );
}
