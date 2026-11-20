import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { messages } from "@/lib/i18n";
import { SplitView } from "./split-view";
import { PaneOrnament } from "./ui";

const EXAMPLES = [
  { q: "neko", note: "romaji" },
  { q: "たべる", note: "hiragana" },
  { q: "食べなかった", note: "conjugated" },
  { q: "konichiwa", note: "approximate" },
  { q: "tōkyō", note: "macrons" },
  { q: "cat", note: "english" },
  { q: "chat", note: "french" },
  { q: "cat #noun", note: "filter" },
] as const;

/** What the app shows before anything is searched: example searches and a short guide. */
export function Welcome({ lang }: { lang: Lang }) {
  return <SplitView sidebar={<Examples lang={lang} />} detail={<Guide lang={lang} />} />;
}

/** Example searches; the sidebar when nothing is searched. */
export function Examples({ lang }: { lang: Lang }) {
  const m = messages(lang);
  return (
    <>
      <p className="mb-4 text-sm text-muted">{m.tryASearch}</p>
      <ul className="space-y-2">
        {EXAMPLES.map((e) => (
          <li key={e.q}>
            <Link
              href={`/search?q=${encodeURIComponent(e.q)}`}
              className="group flex items-baseline justify-between gap-3 rounded-2xl bg-surface p-4 shadow-(--shadow-card) transition hover:-translate-y-px hover:shadow-(--shadow-lift)"
            >
              <span className="text-lg font-medium group-hover:text-accent">{e.q}</span>
              <span className="text-xs text-muted">{m.examples[e.note]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** How to search; shown beside the examples and when a search finds nothing. */
export function Guide({ lang }: { lang: Lang }) {
  const m = messages(lang);
  return (
    <div className="space-y-8">
      <div className="relative isolate">
        <PaneOrnament char="橋" />
        <p lang="ja" className="pt-2 font-serif-jp text-6xl font-bold text-accent">
          架け橋
        </p>
        <span
          aria-hidden
          className="mt-3 block h-1 w-16 rounded-full bg-gradient-to-r from-accent via-accent-2 to-accent-3"
        />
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
