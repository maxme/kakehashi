import Link from "next/link";
import { SplitView } from "./split-view";

const EXAMPLES = [
  { q: "neko", note: "romaji" },
  { q: "たべる", note: "hiragana" },
  { q: "食べなかった", note: "conjugated form" },
  { q: "konichiwa", note: "approximate spelling" },
  { q: "tōkyō", note: "macrons" },
  { q: "cat", note: "English" },
  { q: "chat", note: "French (switch to FR)" },
];

/** What the app shows before anything is searched: example searches and a short guide. */
export function Welcome() {
  return <SplitView sidebar={<Examples />} detail={<Guide />} />;
}

/** Example searches; the sidebar when nothing is searched. */
export function Examples() {
  return (
    <>
      <p className="mb-4 text-sm text-muted">Try a search</p>
      <ul className="space-y-2">
        {EXAMPLES.map((e) => (
          <li key={e.q}>
            <Link
              href={`/search?q=${encodeURIComponent(e.q)}`}
              className="group flex items-baseline justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-accent/40"
            >
              <span className="text-lg font-medium group-hover:text-accent">{e.q}</span>
              <span className="text-xs text-muted">{e.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** How to search; shown beside the examples and when a search finds nothing. */
export function Guide() {
  return (
    <div className="space-y-8">
      <div>
        <p lang="ja" className="font-serif-jp text-5xl font-bold text-accent">
          架け橋
        </p>
        <p className="mt-3 max-w-prose text-lg">A bridge between Japanese, English and French.</p>
      </div>
      <ul className="max-w-prose space-y-3 text-muted">
        <li>
          <span className="font-medium text-ink">Type anything:</span> romaji, hiragana, katakana,
          kanji, or a word in English or French.
        </li>
        <li>
          <span className="font-medium text-ink">Conjugated forms and typos are fine:</span>{" "}
          食べなかった finds 食べる, konichiwa finds こんにちは.
        </li>
        <li>
          <span className="font-medium text-ink">Click a kanji</span> to see its meaning, readings,
          stroke order and components.
        </li>
        <li>
          <span className="font-medium text-ink">Meanings in French:</span> use the EN / FR switch
          at the top.
        </li>
      </ul>
      <p className="text-sm text-muted">
        Press <kbd className="rounded border border-line px-1.5 text-xs">/</kbd> or{" "}
        <kbd className="rounded border border-line px-1.5 text-xs">⌘K</kbd> to jump to the search
        box.
      </p>
    </div>
  );
}
