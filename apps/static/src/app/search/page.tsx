"use client";

import {
  type DictionaryIndex,
  type Lang,
  type SearchResult,
  type StaticEntry,
  type StaticKanji,
  searchDictionary,
} from "@kakehashi/core";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useMemo } from "react";
import { SplitView } from "@/components/split-view";
import { Badge } from "@/components/ui";
import { Guide, Welcome } from "@/components/welcome";
import { WordDetails } from "@/components/word-details";
import { useDictionary, useKanji } from "@/lib/dictionary";
import { isCommon, modelLabel, reasonsLabel, tagLabel } from "@/lib/labels";
import { useLang } from "@/lib/lang";

export default function SearchPage() {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results />
    </Suspense>
  );
}

/**
 * Results list with the selected word beside it on wide screens (?id=…, the first result
 * by default). On small screens the list and the selected word are shown one at a time.
 */
function Results() {
  const params = useSearchParams();
  const input = (params.get("q") ?? "").trim();
  const requested = Number(params.get("id"));
  const lang = useLang();
  const dictionary = useDictionary();

  const search = useMemo(
    () => (dictionary.value && input ? searchDictionary(dictionary.value, input, { lang }) : null),
    [dictionary.value, input, lang],
  );

  if (!input) return <Welcome />;
  if (dictionary.error) return <Message>Could not load the dictionary: {dictionary.error}</Message>;
  if (!search) return <ResultsSkeleton />;

  const { query, results } = search;
  const selected = results.find((r) => r.id === requested) ?? results[0];

  const summary = (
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

  const listHref = `/search?q=${encodeURIComponent(input)}`;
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
                <ResultLink selected={r.id === selected.id} href={`${listHref}&id=${r.id}`}>
                  <ResultCard result={r} query={query.raw} lang={lang} />
                </ResultLink>
              </li>
            ))}
          </ul>
        </>
      }
      detail={
        <SelectedWord id={selected.id} lang={lang} listHref={listHref} entries={dictionary.value} />
      }
    />
  );
}

function SelectedWord({
  id,
  lang,
  listHref,
  entries,
}: {
  id: number;
  lang: Lang;
  listHref: string;
  entries: DictionaryIndex | null;
}) {
  const i = entries?.byId.get(id);
  const entry = entries && i !== undefined ? entries.entries[i] : undefined;
  if (!entry) return <div className="h-64 animate-pulse rounded-2xl bg-paper" />;
  return <WordDetailsWithKanji entry={entry} lang={lang} listHref={listHref} />;
}

function WordDetailsWithKanji({
  entry,
  lang,
  listHref,
}: {
  entry: StaticEntry;
  lang: Lang;
  listHref: string;
}) {
  const kanji = useKanji(entry.kanji.length > 0);
  const map: Map<string, StaticKanji> = kanji.value ?? new Map();
  return (
    <>
      <Link
        href={listHref}
        className="mb-6 inline-block text-sm text-accent hover:underline lg:hidden"
      >
        ← All results
      </Link>
      <WordDetails entry={entry} lang={lang} kanji={map} />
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
  lang: Lang;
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

function Message({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-line p-8 text-center text-muted">{children}</p>;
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
