"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 200;

/**
 * Search-as-you-type input. Updates /search?q=… after a short pause, but never while an
 * IME composition is in progress (typing Japanese). Focus with "/" or ⌘K / Ctrl+K.
 */
export function SearchBox({ large = false }: { large?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = pathname === "/search" ? (params.get("q") ?? "") : "";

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
    lastSent.current = query;
    const url = `/search?q=${encodeURIComponent(query)}`;
    if (pathname === "/search") router.replace(url, { scroll: false });
    else router.push(url);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: debounce on typing only; go reads the current route
  useEffect(() => {
    if (composing) return;
    const timer = setTimeout(() => go(value), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, composing]);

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
    <search className="block w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(value);
        }}
        className="relative w-full"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 fill-none stroke-muted stroke-2 ${large ? "left-5 size-6" : "left-3.5 size-4"}`}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          type="search"
          aria-label="Search the dictionary"
          placeholder={large ? "neko, ねこ, 猫, cat, chat…" : "Search…"}
          // biome-ignore lint/a11y/noAutofocus: the home page exists to type a search
          autoFocus={large}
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
          className={`w-full rounded-full border [&::-webkit-search-cancel-button]:appearance-none border-line bg-surface text-ink shadow-sm outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/15 ${
            large ? "h-16 pl-14 pr-14 text-xl" : "h-10 pl-10 pr-10 text-[15px]"
          }`}
        />
        <kbd
          className={`pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line px-1.5 font-sans text-xs text-muted sm:block ${value ? "opacity-0" : ""}`}
        >
          /
        </kbd>
      </form>
    </search>
  );
}
