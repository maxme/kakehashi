import type { SearchResult } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui";
import { search } from "@/lib/data";
import { isCommon, reasonsLabel, tagLabel } from "@/lib/labels";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const input = typeof q === "string" ? q.trim() : "";
  if (!input) return <p className="text-muted">Type something to search.</p>;

  const lang = await getLang();
  const { query, results } = await search(input, lang);

  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        {results.length === 0
          ? "No results for "
          : `${results.length} result${results.length > 1 ? "s" : ""} for `}
        <span className="font-medium text-ink">{query.raw}</span>
        {query.script === "romaji" && query.japanese[0] && (
          <>
            {" "}
            · read as{" "}
            <span lang="ja" className="font-medium text-ink">
              {query.japanese[0]}
            </span>
          </>
        )}
      </p>
      {results.length === 0 ? (
        <NoResults />
      ) : (
        <ul className="space-y-3">
          {results.map((r) => (
            <li key={r.id}>
              <ResultCard result={r} query={query.raw} lang={lang} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ResultCard({
  result: r,
  query,
  lang,
}: {
  result: SearchResult;
  query: string;
  lang: "en" | "fr";
}) {
  const headword = r.kanji[0] ?? r.readings[0] ?? "";
  const reading = r.kanji.length > 0 ? r.readings[0] : null;
  return (
    <Link
      href={`/word/${r.id}`}
      className="group block rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/40 hover:shadow-md hover:shadow-ink/5"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span lang="ja" className="font-serif-jp text-2xl font-bold group-hover:text-accent">
          {headword}
        </span>
        {reading && (
          <span lang="ja" className="text-muted">
            {reading}
          </span>
        )}
        <span className="ml-auto flex flex-wrap gap-1.5">
          {r.match.kind === "deinflected" && (
            <Badge tone="accent" title={`${query} is a form of ${r.match.form}`}>
              {query} → {reasonsLabel(r.match.reasons)}
            </Badge>
          )}
          {isCommon(r.rank) && <Badge>common</Badge>}
          {r.glossLang !== lang && <Badge title="No French translation yet">EN</Badge>}
        </span>
      </div>
      <ol className="mt-2 space-y-1 text-[15px] leading-relaxed">
        {r.senses.slice(0, 3).map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: senses have no id
          <li key={i} className="flex gap-2">
            <span className="w-4 shrink-0 text-right text-sm text-muted">{i + 1}.</span>
            <span>
              {s.partsOfSpeech[0] && (
                <span className="mr-2 text-xs text-muted">{tagLabel(s.partsOfSpeech[0])}</span>
              )}
              {s.glosses.join("; ")}
            </span>
          </li>
        ))}
      </ol>
      {r.senses.length > 3 && (
        <p className="mt-1 pl-6 text-xs text-muted">+{r.senses.length - 3} more meanings</p>
      )}
    </Link>
  );
}

function NoResults() {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
      <p>
        Nothing found. Try the dictionary form (食べる rather than 食べた), or another spelling.
      </p>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="space-y-3" aria-busy>
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
      ))}
    </ul>
  );
}
