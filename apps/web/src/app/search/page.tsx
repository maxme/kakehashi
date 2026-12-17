import { type FilterName, filterHashtag, type Lang, parseFilters } from "@kakehashi/core";
import { type GlossLang, parseSearchSort, type SearchResult, type SearchSort } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { CompareDetails } from "@/components/compare-details";
import { KanjiDetails } from "@/components/kanji-details";
import { RecordSearch } from "@/components/record-search";
import { ResultKeys } from "@/components/result-keys";
import { BackToList, ResultLink } from "@/components/result-nav";
import { SortSelect } from "@/components/sort-select";
import { SplitView } from "@/components/split-view";
import { Badge } from "@/components/ui";
import { Examples, Guide } from "@/components/welcome";
import { WordDetails } from "@/components/word-details";
import { entry, search } from "@/lib/data";
import { messages } from "@/lib/i18n";
import { isCommon, reasonsLabel, tagLabel } from "@/lib/labels";
import { getLang } from "@/lib/lang";

// Search pages link to endless other searches (each word, each kanji): keep crawlers out of
// them, they would render the whole dictionary page by page. The home page stays indexable.
export const metadata: Metadata = { title: "Search", robots: { index: false, follow: false } };

/**
 * The search results sit in a sidebar that is always shown. The detail pane beside it shows
 * the selected word (?id=…, the first result by default) or a kanji (?k=…).
 */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q, id, k, ks, kanji, cmp, cmp2, sort: sortParam } = await searchParams;
  // A link such as ?kanji=猫 opens that kanji, like the kanji links of the site (?k=猫).
  if (typeof kanji === "string" && kanji.trim() && !k) {
    redirect(`/search?k=${encodeURIComponent(kanji.trim())}`);
  }
  const input = typeof q === "string" ? q.trim() : "";
  // "梅香 #kanji" lists each kanji (ks) in the results; the first one, or k, is open.
  const kanjiList = typeof ks === "string" ? [...new Set([...ks.trim()])] : [];
  const literal = (typeof k === "string" ? k.trim() : "") || (kanjiList[0] ?? "");
  const requested = typeof id === "string" ? Number(id) : Number.NaN;
  const lang = await getLang();
  const sort = parseSearchSort(sortParam);
  const searched = input ? await search(input, lang, sort) : null;
  const results = searched?.results ?? [];
  const selected = results.find((r) => r.id === requested) ?? results[0];
  const kanjiHref = (l: string) => searchHref(input, { id: selected?.id, k: l, sort });
  // Phones show either the list or the open word: the word is open when the URL names one.
  // "花 #compare 花火" (cmp and cmp2) compares two entries in the detail pane.
  const compared =
    typeof cmp === "string" && typeof cmp2 === "string" && cmp.trim() && cmp2.trim()
      ? ([cmp.trim(), cmp2.trim()] as const)
      : null;
  const wordOpen = Boolean(compared) || Boolean(literal) || !Number.isNaN(requested);
  const m = messages(lang);

  let detail: ReactNode;
  if (compared) {
    detail = (
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface" />}>
        <CompareDetails a={compared[0]} b={compared[1]} lang={lang} />
      </Suspense>
    );
  } else if (literal) {
    const word = selected && (selected.kanji[0] ?? selected.readings[0]);
    detail = (
      <>
        {/* Where this kanji was opened from: the results (phones only, the list is beside it on
            wide screens), then the word. */}
        {(input || word) && (
          <nav aria-label={m.search.breadcrumb} className="mb-6 text-sm">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {input && (
                <li className="flex items-center gap-2 lg:hidden">
                  <BackToList
                    href={searchHref(input, { sort })}
                    className="text-accent hover:underline"
                  >
                    {m.search.results}
                  </BackToList>
                  <Separator />
                </li>
              )}
              {word && (
                <li className="flex items-center gap-2">
                  <Link
                    href={searchHref(input, { id: selected.id, sort })}
                    lang="ja"
                    className="text-accent hover:underline"
                  >
                    {word}
                  </Link>
                  <Separator />
                </li>
              )}
              <li lang="ja" aria-current="page" className="text-muted">
                {literal}
              </li>
            </ol>
          </nav>
        )}
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface" />}>
          <KanjiDetails literal={literal} kanjiHref={kanjiHref} />
        </Suspense>
      </>
    );
  } else if (selected) {
    detail = (
      <>
        {input && (
          <BackToList
            href={searchHref(input, { sort })}
            className="mb-4 inline-block text-sm text-accent hover:underline lg:hidden"
          >
            {m.search.backToResults}
          </BackToList>
        )}
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-paper" />}>
          <SelectedWord id={selected.id} lang={lang} kanjiHref={kanjiHref} />
        </Suspense>
      </>
    );
  } else {
    detail = <Guide lang={lang} />;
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
                  replace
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
          <>
            {input && <RecordSearch query={input} lang={lang} />}
            {input ? (
              <>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted">
                  <p>
                    {results.length === 0
                      ? `${messages(lang).search.noResultsFor} `
                      : `${messages(lang).search.resultCount(results.length, "").trimEnd()} `}
                    <span className="font-medium text-ink">{searched?.query.raw}</span>
                    {searched?.query.script === "romaji" && searched.query.japanese[0] && (
                      <>
                        {" "}
                        · {messages(lang).search.readAs}{" "}
                        <span lang="ja" className="font-medium text-ink">
                          {searched.query.japanese[0]}
                        </span>
                      </>
                    )}
                  </p>
                  {results.length > 1 && <SortSelect query={input} sort={sort} lang={lang} />}
                </div>
                <ActiveFilters input={input} lang={lang} sort={sort} />
                {results.length === 0 ? (
                  <NoResults input={input} lang={lang} />
                ) : (
                  <ul className="space-y-2">
                    <ResultKeys />
                    {results.map((r) => (
                      <li key={r.id}>
                        <ResultLink
                          selected={r.id === selected?.id}
                          replace={wordOpen}
                          href={searchHref(input, { id: r.id, sort })}
                        >
                          <ResultCard result={r} query={searched?.query.raw ?? input} lang={lang} />
                        </ResultLink>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <Examples lang={lang} />
            )}
          </>
        )
      }
      detail={detail}
    />
  );
}

/** The search page's URL: the query, a selected word (`id`) and a kanji shown beside it (`k`). */
function searchHref(
  query: string,
  { id, k, sort = "relevance" }: { id?: number; k?: string; sort?: SearchSort } = {},
) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (id !== undefined) params.set("id", String(id));
  if (k) params.set("k", k);
  if (sort !== "relevance") params.set("sort", sort);
  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}

async function SelectedWord({
  id,
  lang,
  kanjiHref,
}: {
  id: number;
  lang: GlossLang;
  kanjiHref: (literal: string) => string;
}) {
  const e = await entry(id, lang);
  if (!e) return null;
  return <WordDetails entry={e} lang={lang} kanjiHref={kanjiHref} />;
}

/** The "›" between the steps of the breadcrumb. */
function Separator() {
  return (
    <span aria-hidden className="text-muted">
      ›
    </span>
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
            <Badge tone="accent" title={messages(lang).search.isFormOf(query, r.match.form)}>
              {query} → {reasonsLabel(r.match.reasons, lang)}
            </Badge>
          )}
          {r.match.kind === "fuzzy" && (
            <Badge tone="accent" title={messages(lang).search.spelled(r.match.reading)}>
              ≈ {r.match.reading}
            </Badge>
          )}
          {isCommon(r.rank) && <Badge tone="accent">{messages(lang).search.common}</Badge>}
          {r.frequency && (
            <Badge title={messages(lang).search.frequencyTopTitle}>
              {messages(lang).search.frequencyTop(r.frequency)}
            </Badge>
          )}
          {r.jlpt && <Badge title="OpenJLPT">JLPT N{r.jlpt}</Badge>}
          {r.glossLang !== lang && <Badge title={messages(lang).search.noFrench}>EN</Badge>}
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

/** The query without one filter (or without all of them): its other words and hashtags. */
function withoutFilter(input: string, removed?: FilterName) {
  const { text, filters } = parseFilters(input);
  const kept = removed ? filters.filter((f) => f !== removed) : [];
  return [text, ...kept.map(filterHashtag)].join(" ").trim();
}

/** The filters of the search (#noun…), each with a button that removes it. */
function ActiveFilters({ input, lang, sort }: { input: string; lang: Lang; sort: SearchSort }) {
  const m = messages(lang);
  const { filters } = parseFilters(input);
  if (filters.length === 0) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">{m.search.activeFilters}</span>
      {filters.map((f) => (
        <Link
          key={f}
          href={searchHref(withoutFilter(input, f), { sort })}
          aria-label={m.search.removeFilter(filterHashtag(f))}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft py-1 pr-2 pl-3 font-medium text-accent transition hover:bg-accent hover:text-paper"
        >
          {filterHashtag(f)}
          <span aria-hidden className="text-base leading-none">
            ×
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Nothing found: a hint, and the searches that may find something. */
function NoResults({ input, lang }: { input: string; lang: Lang }) {
  const m = messages(lang);
  const { filters } = parseFilters(input);
  const unfiltered = filters.length > 0 ? withoutFilter(input) : "";
  const kanjis = [...new Set(input.match(/\p{Script=Han}/gu) ?? [])];
  const ideas = [
    unfiltered && { href: searchHref(unfiltered), label: m.search.withoutFilters },
    kanjis.length > 0 && {
      href: `/search?k=${encodeURIComponent(kanjis[0] ?? "")}${kanjis.length > 1 ? `&ks=${encodeURIComponent(kanjis.join(""))}` : ""}`,
      label: m.search.seeKanji,
    },
  ].filter((idea) => idea !== false && idea !== "");
  return (
    <div className="rounded-2xl border border-dashed border-line p-6 text-muted">
      <p>{m.search.nothingFound}</p>
      {ideas.length > 0 && (
        <>
          <p className="mt-4 text-sm">{m.search.otherIdeas}</p>
          <ul className="mt-2 space-y-1.5">
            {ideas.map((idea) => (
              <li key={idea.href}>
                <Link href={idea.href} className="text-accent hover:underline">
                  {idea.label} →
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <SplitView
      sidebar={
        <ul className="space-y-2" aria-busy>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-surface" />
          ))}
        </ul>
      }
      detail={<div className="h-64 animate-pulse rounded-2xl bg-paper" />}
    />
  );
}
