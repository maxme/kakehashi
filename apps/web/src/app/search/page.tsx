import type { Lang } from "@kakehashi/core";
import type { GlossLang, SearchResult } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { KanjiDetails } from "@/components/kanji-details";
import { RecordSearch } from "@/components/record-search";
import { ResultKeys } from "@/components/result-keys";
import { SplitView } from "@/components/split-view";
import { Badge } from "@/components/ui";
import { Examples, Guide } from "@/components/welcome";
import { WordDetails } from "@/components/word-details";
import { entry, search } from "@/lib/data";
import { messages } from "@/lib/i18n";
import { isCommon, modelLabel, reasonsLabel, tagLabel } from "@/lib/labels";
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
  const { q, id, k, ks, kanji } = await searchParams;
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
  const searched = input ? await search(input, lang) : null;
  const results = searched?.results ?? [];
  const selected = results.find((r) => r.id === requested) ?? results[0];
  const kanjiHref = (l: string) => searchHref(input, { id: selected?.id, k: l });
  // Phones show either the list or the open word: the word is open when the URL names one.
  const wordOpen = Boolean(literal) || !Number.isNaN(requested);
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
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface" />}>
          <KanjiDetails literal={literal} kanjiHref={kanjiHref} />
        </Suspense>
      </>
    );
  } else if (selected) {
    detail = (
      <>
        {backToList}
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
                <p className="mb-4 text-sm text-muted">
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
                {results.length === 0 ? (
                  <NoResults lang={lang} />
                ) : (
                  <ul className="space-y-2">
                    <ResultKeys />
                    {results.map((r) => (
                      <li key={r.id}>
                        <ResultLink
                          selected={r.id === selected?.id}
                          href={searchHref(input, { id: r.id })}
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
function searchHref(query: string, { id, k }: { id?: number; k?: string } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (id !== undefined) params.set("id", String(id));
  if (k) params.set("k", k);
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
      data-result
      className={`group relative block overflow-hidden rounded-2xl bg-surface p-4 transition ${
        selected
          ? "shadow-(--shadow-card) lg:shadow-(--shadow-lift) lg:before:absolute lg:before:inset-y-3 lg:before:left-0 lg:before:w-1 lg:before:rounded-r-full lg:before:bg-accent"
          : "shadow-(--shadow-card) hover:-translate-y-px hover:shadow-(--shadow-lift)"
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
          {r.frequency && <Badge title="Best rank in the frequency lists">top {r.frequency}</Badge>}
          {r.jlpt && <Badge title="OpenJLPT">JLPT N{r.jlpt}</Badge>}
          {r.glossLang !== lang && <Badge title={messages(lang).search.noFrench}>EN</Badge>}
          {r.glossLang === lang && r.senses.some((s) => s.machineModel) && (
            <Badge
              title={messages(lang).search.machineFrom(
                modelLabel(r.senses.find((s) => s.machineModel)?.machineModel ?? ""),
              )}
            >
              {messages(lang).kanjiPanel.auto}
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

function NoResults({ lang }: { lang: Lang }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
      <p>{messages(lang).search.nothingFound}</p>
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
