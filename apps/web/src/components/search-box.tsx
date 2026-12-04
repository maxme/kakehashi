"use client";

import {
  filterHashtag,
  hiraganaHint,
  kanjiQueryLiterals,
  type Lang,
  parseFilters,
  suggestionQuery,
} from "@kakehashi/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { FilterMenu } from "@/components/filter-menu";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type Suggestion = Awaited<ReturnType<typeof trpc.suggest.query>>[number];

/** How long the reader must pause before the suggestions are asked for. */
const SUGGEST_DELAY_MS = 150;

/**
 * Search box in the header. The search runs when Enter is pressed, never while typing (nor during
 * an IME composition, typing Japanese). Focused on arrival when
 * there is no query yet; focus it any time with "/" or ⌘K / Ctrl+K.
 *
 * While suggestions are listed (a combobox), the first one is highlighted and Enter opens it;
 * ↑/↓ move the highlight, and ↑ from the first one (or Escape) leaves the list, so Enter searches
 * the text typed. Each search is a new history entry, so the back button returns to the last one.
 */
export function SearchBox({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = pathname === "/search" ? (params.get("q") ?? "") : "";

  const [value, setValue] = useState(urlQuery);
  const [composing, setComposing] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  // The highlighted suggestion; -1 when none is (Enter then searches the text typed).
  const [active, setActive] = useState(0);
  const listId = useId();
  // Enter pressed while an IME composes (it confirms the conversion): the list closes when it ends.
  const enterDuringComposition = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const lastSent = useRef(urlQuery);

  // Follow the URL when it changes from outside (back/forward, links), not from our own updates.
  useEffect(() => {
    if (urlQuery !== lastSent.current) {
      lastSent.current = urlQuery;
      setValue(urlQuery);
    }
  }, [urlQuery]);

  const go = (q: string) => {
    const query = q.trim();
    if (!query || query === lastSent.current) return;
    const kanjis = kanjiQueryLiterals(query);
    // "猫 #kanji" opens the kanji's details, the same page as a kanji link; "梅香 #kanji" lists
    // each kanji and opens the first. Nothing is searched, so the URL has no query to follow and
    // the box keeps what was typed.
    lastSent.current = kanjis ? "" : query;
    const url = kanjis
      ? `/search?k=${encodeURIComponent(kanjis[0] ?? "")}${kanjis.length > 1 ? `&ks=${encodeURIComponent(kanjis.join(""))}` : ""}`
      : `/search?q=${encodeURIComponent(query)}`;
    router.push(url, { scroll: pathname !== "/search" });
  };

  // Suggestions while typing: words that start with the reading or kanji typed, or, when none
  // does, with a French or English gloss starting with the word typed. This only lists them (it is
  // not the search, which waits for Enter), and nothing is asked during an IME.
  useEffect(() => {
    const q = composing ? null : suggestionQuery(value);
    if (!q) {
      setSuggestions([]);
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      trpc.suggest
        .query({ q, lang })
        .then((found) => {
          if (!stale) {
            setSuggestions(found);
            setActive(0);
          }
        })
        .catch(() => {
          if (!stale) setSuggestions([]);
        });
    }, SUGGEST_DELAY_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [value, composing, lang]);

  // Opens the word itself (not a search): its page with the word selected.
  const choose = (word: Suggestion) => {
    const query = word.kanji ?? word.reading;
    lastSent.current = query;
    setOpen(false);
    setSuggestions([]);
    router.push(`/search?q=${encodeURIComponent(query)}&id=${word.entryId}`, {
      scroll: pathname !== "/search",
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if ((e.key === "/" && !typing) || (e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const listed = open && suggestions.length > 0;
  const hint = hiraganaHint(value);
  const optionId = (i: number) => `${listId}-${i}`;

  return (
    <search className="flex w-full items-center gap-2">
      <form
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          // Enter closes the suggestions: they come back only when the reader types again.
          setOpen(false);
          // Enter only: nothing is searched while typing, and not while an IME is composing.
          if (!composing) go(value);
        }}
        className="relative min-w-0 flex-1"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 fill-none stroke-muted stroke-2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-label={m.searchLabel}
          aria-expanded={listed}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={listed && active >= 0 ? optionId(active) : undefined}
          placeholder="neko, ねこ, 猫, cat, chat…"
          // biome-ignore lint/a11y/noAutofocus: a dictionary opens ready to type a search
          autoFocus={!urlQuery}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && composing) enterDuringComposition.current = true;
            if (composing || !listed) return;
            // The arrows move in the suggestions (not between the results, see ResultKeys).
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              e.stopPropagation();
              setActive((a) =>
                e.key === "ArrowDown"
                  ? Math.min(a + 1, suggestions.length - 1)
                  : Math.max(a - 1, -1),
              );
            }
            // Enter opens the highlighted suggestion; with none highlighted, it searches.
            const chosen = suggestions[active];
            if (e.key === "Enter" && chosen) {
              e.preventDefault();
              choose(chosen);
            }
          }}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={(e) => {
            setComposing(false);
            if (enterDuringComposition.current) {
              enterDuringComposition.current = false;
              setOpen(false);
            }
            setValue(e.currentTarget.value);
          }}
          className="h-10 w-full rounded-full border border-line bg-surface pr-10 pl-10 text-base text-ink shadow-sm outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:appearance-none"
        />
        <kbd
          className={`pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line px-1.5 font-sans text-xs text-muted sm:block ${value ? "opacity-0" : ""}`}
        >
          /
        </kbd>
        {open && (hint || suggestions.length > 0) && (
          <div className="absolute top-full right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-lg">
            {hint && (
              <p
                lang="ja"
                aria-live="polite"
                className="px-4 py-1.5 font-word-jp text-sm text-muted"
              >
                {hint}
              </p>
            )}
            <div id={listId} role="listbox" aria-label={m.searchLabel}>
              {suggestions.map((word, i) => (
                // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard picks options from the search box (aria-activedescendant)
                <div
                  key={word.entryId}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  // Keeps the focus in the box, so the list stays open until a word is chosen.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(word)}
                  className={`flex w-full cursor-pointer items-baseline gap-3 px-4 py-2 text-left transition ${
                    i === active ? "bg-accent-soft" : ""
                  }`}
                >
                  <span lang="ja" className="font-word-jp text-base text-ink">
                    {word.kanji ?? word.reading}
                  </span>
                  {word.kanji && (
                    <span lang="ja" className="text-sm text-muted">
                      {word.reading}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
      <FilterMenu
        lang={lang}
        active={parseFilters(value).filters}
        onToggle={(name) => {
          // Adds the filter's hashtag to the text, or takes it out when it is there.
          const { text, filters } = parseFilters(value);
          const next = filters.includes(name)
            ? filters.filter((f) => f !== name)
            : [...filters, name];
          const query = [text, ...next.map(filterHashtag)].join(" ").trim();
          setValue(query ? `${query} ` : "");
          input.current?.focus();
        }}
      />
    </search>
  );
}
