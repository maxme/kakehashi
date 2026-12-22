"use client";

import type { Lang } from "@kakehashi/core";
import type { SearchSort } from "@kakehashi/db";
import { BASE_PATH } from "@/lib/base-path";
import { messages } from "@/lib/i18n";

/**
 * "Sort by" control at the end of the results line. A plain GET form: choosing an option
 * submits the search again with `sort` in the URL, so it works before scripts load too.
 * The onChange handler needs a client component: the search page is a server component.
 */
export function SortSelect({ query, sort, lang }: { query: string; sort: SearchSort; lang: Lang }) {
  const m = messages(lang).search;
  return (
    // A raw form action does not get the basePath that Next.js adds to links.
    <form action={`${BASE_PATH}/search`} method="get" className="flex items-center gap-2">
      <input type="hidden" name="q" value={query} />
      <label htmlFor="search-sort" className="text-muted">
        {m.sortLabel}
      </label>
      <select
        id="search-sort"
        name="sort"
        defaultValue={sort}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="rounded-md border border-field bg-surface px-2 py-1 text-ink"
      >
        {(["relevance", "frequency", "jlpt-n5-first", "jlpt-n1-first"] as const).map((value) => (
          <option key={value} value={value}>
            {m.sortOptions[value]}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="text-accent hover:underline">
          {m.sortApply}
        </button>
      </noscript>
    </form>
  );
}
