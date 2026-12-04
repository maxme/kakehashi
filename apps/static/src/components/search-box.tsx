"use client";

import { hiraganaHint, kanjiQueryLiterals, suggestionQuery } from "@kakehashi/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FilterMenu } from "@/components/filter-menu";
import { prefetchDictionary, runSuggest } from "@/lib/dictionary";
import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang";

/**
 * Search box in the header. The search runs when Enter is pressed, never while typing (nor during
 * an IME composition, typing Japanese). Focused on arrival when
 * there is no query yet; focus it any time with "/" or ⌘K / Ctrl+K.
 */
export function SearchBox() {
  const lang = useLang();
  const m = messages(lang);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // The static build has trailing slashes ("/search/"), so compare without them.
  const onSearch = pathname.replace(/\/$/, "") === "/search";
  const urlQuery = onSearch ? (params.get("q") ?? "") : "";

  // The dictionary starts loading as soon as the search box is shown, so the first search is quick.
  useEffect(() => {
    prefetchDictionary();
  }, []);

  const [value, setValue] = useState(urlQuery);
  const [composing, setComposing] = useState(false);
  const [suggestions, setSuggestions] = useState<
    { entryId: number; kanji: string | null; reading: string }[]
  >([]);
  const [open, setOpen] = useState(false);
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

  // Suggestions while typing: words that start with the reading or kanji typed, or with a French
  // or English gloss when none does (not a search, which waits for Enter). Nothing is asked during
  // an IME composition.
  useEffect(() => {
    const q = composing ? null : suggestionQuery(value);
    if (!q) {
      setSuggestions([]);
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      runSuggest(q, lang)
        .then((found) => {
          if (!stale) setSuggestions(found);
        })
        .catch(() => {
          if (!stale) setSuggestions([]);
        });
    }, 150);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [value, composing, lang]);

  // Opens the chosen word on its page, selected.
  const choose = (word: { entryId: number; kanji: string | null; reading: string }) => {
    const query = word.kanji ?? word.reading;
    lastSent.current = query;
    setOpen(false);
    setSuggestions([]);
    const url = `/search?q=${encodeURIComponent(query)}&id=${word.entryId}`;
    if (onSearch) router.replace(url, { scroll: false });
    else router.push(url);
  };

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
    if (onSearch) router.replace(url, { scroll: false });
    else router.push(url);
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
          aria-label={m.searchLabel}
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
            // Enter opens the first suggestion when the list is shown; otherwise it searches.
            if (e.key === "Enter" && !composing && open && suggestions.length > 0) {
              e.preventDefault();
              const first = suggestions[0];
              if (first) choose(first);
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
        {open && (hiraganaHint(value) || suggestions.length > 0) && (
          <div className="absolute top-full right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-lg">
            {hiraganaHint(value) && (
              <p
                lang="ja"
                aria-live="polite"
                className="px-4 py-1.5 font-word-jp text-sm text-muted"
              >
                {hiraganaHint(value)}
              </p>
            )}
            {suggestions.map((word) => (
              <button
                key={word.entryId}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(word)}
                className="flex w-full items-baseline gap-3 px-4 py-2 text-left transition hover:bg-accent-soft"
              >
                <span lang="ja" className="font-word-jp text-base text-ink">
                  {word.kanji ?? word.reading}
                </span>
                {word.kanji && (
                  <span lang="ja" className="text-sm text-muted">
                    {word.reading}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </form>
      <FilterMenu
        lang={lang}
        onPick={(hashtag) => {
          setValue((current) => `${current.trimEnd()}${current.trim() ? " " : ""}${hashtag} `);
          input.current?.focus();
        }}
      />
    </search>
  );
}
