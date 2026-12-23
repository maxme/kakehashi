import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { messages } from "@/lib/i18n";
import { PersonalHome } from "./personal-home";
import { RandomExamples } from "./random-examples";
import { SplitView } from "./split-view";
import { PaneOrnament } from "./ui";

/** What the app shows before anything is searched: example searches and a short guide. */
export function Welcome({ lang }: { lang: Lang }) {
  return (
    <SplitView
      sidebar={
        <>
          <PersonalHome lang={lang} />
          <Examples lang={lang} />
        </>
      }
      detail={<Guide lang={lang} />}
    />
  );
}

/** Example searches; the sidebar when nothing is searched. */
export function Examples({ lang }: { lang: Lang }) {
  const m = messages(lang);
  return (
    <>
      <p className="mb-4 text-sm text-muted">{m.tryASearch}</p>
      <RandomExamples lang={lang} />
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
