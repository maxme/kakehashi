import Link from "next/link";
import { Suspense } from "react";
import { SearchBox } from "@/components/search-box";

const EXAMPLES = [
  { q: "neko", note: "romaji" },
  { q: "たべる", note: "hiragana" },
  { q: "食べなかった", note: "conjugated" },
  { q: "tōkyō", note: "macrons" },
  { q: "cat", note: "English" },
  { q: "chat", note: "French" },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center pt-[12vh] text-center">
      <h1
        lang="ja"
        className="font-serif-jp text-6xl font-bold tracking-wider text-accent sm:text-7xl"
      >
        架け橋
      </h1>
      <p className="mt-4 max-w-md text-balance text-muted">
        A bridge between Japanese, English and French. Type in romaji, kana, kanji or your own
        language.
      </p>
      <div className="mt-10 w-full max-w-2xl">
        <Suspense>
          <SearchBox large />
        </Suspense>
      </div>
      <ul className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
        {EXAMPLES.map((e) => (
          <li key={e.q}>
            <Link
              href={`/search?q=${encodeURIComponent(e.q)}`}
              className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 transition hover:border-accent/50 hover:text-accent"
            >
              <span className="font-medium">{e.q}</span>
              <span className="text-xs text-muted">{e.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
