"use client";

import { hiraganaHint, kanjiQueryLiterals } from "@kakehashi/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FilterMenu } from "@/components/filter-menu";
import { prefetchDictionary } from "@/lib/dictionary";
import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang";

/**
 * Search box in the header. The search runs when Enter is pressed, never while typing (nor during
 * an IME composition, typing Japanese). Focused on arrival when
 * there is no query yet; focus it any time with "/" or ⌘K / Ctrl+K.
 *
 * Under the box, the typed romaji is shown in hiragana when it converts cleanly ("neko → ねこ").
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

  const hint = hiraganaHint(value);

  return (
    <search className="flex w-full items-center gap-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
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
          onChange={(e) => setValue(e.target.value)}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={(e) => {
            setComposing(false);
            setValue(e.currentTarget.value);
          }}
          className="h-10 w-full rounded-full border border-line bg-surface pr-10 pl-10 text-base text-ink shadow-sm outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:appearance-none"
        />
        <kbd
          className={`pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line px-1.5 font-sans text-xs text-muted sm:block ${value ? "opacity-0" : ""}`}
        >
          /
        </kbd>
        {hint && (
          <p
            lang="ja"
            className="pointer-events-none absolute top-full left-4 mt-0.5 font-word-jp text-xs text-muted/80"
          >
            {hint}
          </p>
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
