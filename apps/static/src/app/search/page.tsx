"use client";

import type { Lang, SearchResult, StaticEntry, StaticKanji } from "@kakehashi/core";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect } from "react";
import { KanjiPanel } from "@/components/kanji-panel";
import { ResultKeys } from "@/components/result-keys";
import { SplitView } from "@/components/split-view";
import { Badge } from "@/components/ui";
import { Examples, Guide } from "@/components/welcome";
import { WordDetails } from "@/components/word-details";
import { type SearchOutcome, useEntry, useKanji, useSearch } from "@/lib/dictionary";
import { messages } from "@/lib/i18n";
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
 * The search results sit in a sidebar that is always shown. The detail pane beside it shows
 * the selected word (?id=…, the first result by default) or a kanji (?k=…).
 */
function Results() {
  const params = useSearchParams();
  const router = useRouter();
  // A link such as ?kanji=猫 opens that kanji, like the kanji links of the site (?k=猫).
  const kanjiParam = (params.get("kanji") ?? "").trim();
  useEffect(() => {
    if (kanjiParam && !params.get("k"))
      router.replace(`/search?k=${encodeURIComponent(kanjiParam)}`);
  }, [kanjiParam, params, router]);
  const input = (params.get("q") ?? "").trim();
  // "梅香 #kanji" lists each kanji (ks) in the results; the first one, or k, is open.
  const kanjiList = [...new Set([...(params.get("ks") ?? "").trim()])];
  const literal = (params.get("k") ?? "").trim() || (kanjiList[0] ?? "");
  const requested = Number(params.get("id"));
  const lang = useLang();
  const searched = useSearch(input, lang);
  const search = searched.value;

  const results = search?.results ?? [];
  const selected = results.find((r) => r.id === requested) ?? results[0];
  const kanjiHref = (k: string) => searchHref(input, { id: selected?.id, k });
  // Phones show either the list or the open word: the word is open when the URL names one.
  const wordOpen = Boolean(literal) || params.has("id");
  const backToList = (
    <Link
      href={searchHref(input)}
      className="mb-4 inline-block text-sm text-accent hover:underline lg:hidden"
    >
      {messages(lang).search.backToResults}
    </Link>
  );

  let detail: ReactNode;
  if (literal) {
    detail = (
      <>
        {backToList}
        <Link
          href={searchHref(input, { id: selected?.id })}
          className="mb-6 inline-block text-sm text-accent hover:underline"
        >
          {messages(lang).search.back}
        </Link>
        <KanjiPanel literal={literal} kanjiHref={kanjiHref} />
      </>
    );
  } else if (selected) {
    detail = (
      <>
        {backToList}
        <SelectedWord id={selected.id} lang={lang} kanjiHref={kanjiHref} />
      </>
    );
  } else if (input && !search) {
    detail = <div className="h-64 animate-pulse rounded-2xl bg-paper" />;
  } else {
    detail = <Guide />;
  }

  return (
    <SplitView
      focus={wordOpen ? "detail" : input ? "list" : undefined}
      detailKey={literal ? `k-${literal}` : selected?.id}
      sidebar={
        kanjiList.length > 1 ? (
          <ul className="space-y-2">
            {kanjiList.map((ch) => (
              <li key={ch}>
                <ResultLink
                  selected={ch === literal}
                  href={`/search?k=${encodeURIComponent(ch)}&ks=${encodeURIComponent(kanjiList.join(""))}`}
                >
                  <span lang="ja" className="text-3xl leading-none">
                    {ch}
                  </span>
                </ResultLink>
              </li>
            ))}
          </ul>
        ) : (
          <Sidebar
            input={input}
            search={search}
            error={searched.error}
            lang={lang}
            selectedId={selected?.id}
          />
        )
      }
      detail={detail}
    />
  );
}

function Sidebar({
  input,
  search,
  error,
  lang,
  selectedId,
}: {
  input: string;
  search: SearchOutcome | null;
  error: string | null;
  lang: Lang;
  selectedId: number | undefined;
}) {
  const m = messages(lang);
  if (!input) return <Examples />;
  if (error) return <Message>{error}</Message>;
  if (!search) return <ListSkeleton />;

  const { query, results } = search;
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {results.length === 0
          ? `${m.search.noResultsFor} `
          : `${m.search.resultCount(results.length, "").trimEnd()} `}
        <span className="font-medium text-ink">{query.raw}</span>
        {query.script === "romaji" && query.japanese[0] && (
          <>
            {" "}
            · {m.search.readAs}{" "}
            <span lang="ja" className="font-medium text-ink">
              {query.japanese[0]}
            </span>
          </>
        )}
      </p>
      {results.length === 0 ? (
        <NoResults lang={lang} />
      ) : (
        <ul className="space-y-2">
          <ResultKeys />
          {results.map((r) => (
            <li key={r.id}>
              <ResultLink selected={r.id === selectedId} href={searchHref(input, { id: r.id })}>
                <ResultCard result={r} query={query.raw} lang={lang} />
              </ResultLink>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** The search page's URL: the query, a selected word (`id`) and a kanji shown beside it (`k`). */
function searchHref(query: string, { id, k }: { id?: number; k?: string } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (id !== undefined) params.set("id", String(id));
  if (k) params.set("k", k);
  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}

function SelectedWord({
  id,
  lang,
  kanjiHref,
}: {
  id: number;
  lang: Lang;
  kanjiHref: (literal: string) => string;
}) {
  const word = useEntry(id);
  if (!word.value) return <div className="h-64 animate-pulse rounded-2xl bg-paper" />;
  return <WordDetailsWithKanji entry={word.value} lang={lang} kanjiHref={kanjiHref} />;
}

function WordDetailsWithKanji({
  entry,
  lang,
  kanjiHref,
}: {
  entry: StaticEntry;
  lang: Lang;
  kanjiHref: (literal: string) => string;
}) {
  const kanji = useKanji(entry.kanji.length > 0);
  const map: Map<string, StaticKanji> = kanji.value ?? new Map();
  return <WordDetails entry={entry} lang={lang} kanji={map} kanjiHref={kanjiHref} />;
}

/** Selects a result: the highlighted card in the sidebar. */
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
      data-result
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
  const m = messages(lang);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span lang="ja" className="font-word-jp text-2xl font-bold group-hover:text-accent">
          {headword}
        </span>
        {reading && (
          <span lang="ja" className="text-muted">
            {reading}
          </span>
        )}
        <span className="ml-auto flex flex-wrap gap-1.5">
          {r.match.kind === "deinflected" && (
            <Badge tone="accent" title={m.search.isFormOf(query, r.match.form)}>
              {query} → {reasonsLabel(r.match.reasons, lang)}
            </Badge>
          )}
          {r.match.kind === "fuzzy" && (
            <Badge tone="accent" title={m.search.spelled(r.match.reading)}>
              ≈ {r.match.reading}
            </Badge>
          )}
          {isCommon(r.rank) && <Badge tone="accent">{m.search.common}</Badge>}
          {r.frequency && <Badge title="Best rank in the frequency lists">top {r.frequency}</Badge>}
          {r.jlpt && <Badge title="OpenJLPT">JLPT N{r.jlpt}</Badge>}
          {r.glossLang !== lang && <Badge title={m.search.noFrench}>EN</Badge>}
          {r.glossLang === lang && r.senses.some((s) => s.machineModel) && (
            <Badge
              title={m.search.machineFrom(
                modelLabel(r.senses.find((s) => s.machineModel)?.machineModel ?? ""),
              )}
            >
              {m.kanjiPanel.auto}
            </Badge>
          )}
        </span>
      </div>
      <ol className="mt-1.5 space-y-0.5 text-base leading-relaxed">
        {r.senses.slice(0, 2).map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: senses have no id
          <li key={i} className="flex gap-2">
            <span className="w-4 shrink-0 text-right text-sm text-muted">{i + 1}.</span>
            <span className="line-clamp-2">
              {s.partsOfSpeech[0] && (
                <span className="mr-2 text-xs text-muted">
                  {tagLabel(s.partsOfSpeech[0], lang)}
                </span>
              )}
              {s.glosses.length > 0 ? s.glosses.join("; ") : s.info}
            </span>
          </li>
        ))}
      </ol>
      {r.senses.length > 2 && (
        <p className="mt-0.5 pl-6 text-xs text-muted">
          {messages(lang).search.moreMeanings(r.senses.length - 2)}
        </p>
      )}
    </>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-line p-8 text-center text-muted">{children}</p>;
}

function NoResults({ lang }: { lang: Lang }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
      <p>{messages(lang).search.nothingFound}</p>
    </div>
  );
}

function ListSkeleton() {
  const m = messages(useLang());
  return (
    <>
      {/* Searches answer at once; only the first one waits, for the dictionary to download. */}
      <p
        role="status"
        className="mb-4 text-sm text-muted opacity-100 transition-opacity delay-700 starting:opacity-0"
      >
        {m.search.loadingDictionary}
      </p>
      <ul className="space-y-2" aria-busy>
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-surface" />
        ))}
      </ul>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <SplitView
      sidebar={<ListSkeleton />}
      detail={<div className="h-64 animate-pulse rounded-2xl bg-paper" />}
    />
  );
}
