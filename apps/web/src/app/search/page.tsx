import type { GlossLang, SearchResult } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { RecordSearch } from "@/components/record-search";
import { SplitView } from "@/components/split-view";
import { Badge } from "@/components/ui";
import { Guide, Welcome } from "@/components/welcome";
import { WordDetails } from "@/components/word-details";
import { entry, search } from "@/lib/data";
import { isCommon, modelLabel, reasonsLabel, tagLabel } from "@/lib/labels";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Search" };

/**
 * Results list with the selected word beside it on wide screens (?id=…, the first result
 * by default). On small screens the list and the selected word are shown one at a time.
 */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q, id } = await searchParams;
  const input = typeof q === "string" ? q.trim() : "";
  if (!input) return <Welcome />;

  const lang = await getLang();
  const { query, results } = await search(input, lang);
  const requested = typeof id === "string" ? Number(id) : Number.NaN;
  const selected = results.find((r) => r.id === requested) ?? results[0];

  const summary = (
    <>
      <RecordSearch query={input} lang={lang} />
      <p className="mb-4 text-sm text-muted">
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
    </>
  );

  if (!selected) {
    return (
      <SplitView
        list={
          <>
            {summary}
            <NoResults />
          </>
        }
        detail={<Guide />}
      />
    );
  }

  return (
    <SplitView
      detailKey={selected.id}
      detailOnMobile={selected.id === requested}
      list={
        <>
          {summary}
          <ul className="space-y-2">
            {results.map((r) => (
              <li key={r.id}>
                <ResultLink
                  selected={r.id === selected.id}
                  href={`/search?q=${encodeURIComponent(input)}&id=${r.id}`}
                >
                  <ResultCard result={r} query={query.raw} lang={lang} />
                </ResultLink>
              </li>
            ))}
          </ul>
        </>
      }
      detail={
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-paper" />}>
          <SelectedWord
            id={selected.id}
            lang={lang}
            listHref={`/search?q=${encodeURIComponent(input)}`}
          />
        </Suspense>
      }
    />
  );
}

async function SelectedWord({
  id,
  lang,
  listHref,
}: {
  id: number;
  lang: GlossLang;
  listHref: string;
}) {
  const e = await entry(id, lang);
  if (!e) return null;
  return (
    <>
      <Link
        href={listHref}
        className="mb-6 inline-block text-sm text-accent hover:underline lg:hidden"
      >
        ← All results
      </Link>
      <WordDetails entry={e} lang={lang} />
    </>
  );
}

/** Selects a result: shown beside the list on wide screens, instead of it on phones. */
function ResultLink({
  selected,
  href,
  children,
}: {
  selected: boolean;
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      replace
      aria-current={selected ? "true" : undefined}
      className={`group block rounded-2xl border p-4 transition ${
        selected
          ? "border-line bg-surface hover:border-accent/40 lg:border-accent/60 lg:bg-accent-soft/40 lg:ring-1 lg:ring-accent/30"
          : "border-line bg-surface hover:border-accent/40"
      }`}
    >
      {children}
    </Link>
  );
}

function ResultCard({
  result: r,
  query,
  lang,
}: {
  result: SearchResult;
  query: string;
  lang: GlossLang;
}) {
  const headword = r.kanji[0] ?? r.readings[0] ?? "";
  const reading = r.kanji.length > 0 ? r.readings[0] : null;
  return (
    <>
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
          {r.match.kind === "fuzzy" && (
            <Badge tone="accent" title={`Spelled ${r.match.reading}`}>
              ≈ {r.match.reading}
            </Badge>
          )}
          {isCommon(r.rank) && <Badge>common</Badge>}
          {r.glossLang !== lang && <Badge title="No French translation yet">EN</Badge>}
          {r.glossLang === lang && r.senses.some((s) => s.machineModel) && (
            <Badge
              title={`Machine-translated from English by ${modelLabel(
                r.senses.find((s) => s.machineModel)?.machineModel ?? "",
              )}`}
            >
              auto
            </Badge>
          )}
        </span>
      </div>
      <ol className="mt-1.5 space-y-0.5 text-[15px] leading-relaxed">
        {r.senses.slice(0, 2).map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: senses have no id
          <li key={i} className="flex gap-2">
            <span className="w-4 shrink-0 text-right text-sm text-muted">{i + 1}.</span>
            <span className="line-clamp-2">
              {s.partsOfSpeech[0] && (
                <span className="mr-2 text-xs text-muted">{tagLabel(s.partsOfSpeech[0])}</span>
              )}
              {s.glosses.join("; ")}
            </span>
          </li>
        ))}
      </ol>
      {r.senses.length > 2 && (
        <p className="mt-0.5 pl-6 text-xs text-muted">+{r.senses.length - 2} more meanings</p>
      )}
    </>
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
    <SplitView
      list={
        <ul className="space-y-2 pt-9" aria-busy>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-surface" />
          ))}
        </ul>
      }
      detail={<div className="h-64 animate-pulse rounded-2xl bg-paper" />}
    />
  );
}
