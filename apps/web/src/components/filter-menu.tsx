"use client";

import { FILTER_NAMES, filterHashtag, type Lang } from "@kakehashi/core";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/lib/i18n";

/**
 * Button beside the search box: lists the part-of-speech filters and adds the chosen hashtag
 * (#noun, #exp…) to the search text.
 */
export function FilterMenu({ lang, onPick }: { lang: Lang; onPick: (hashtag: string) => void }) {
  const m = messages(lang);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="h-10 rounded-full border border-line bg-surface px-4 text-sm text-muted shadow-sm transition hover:border-accent hover:text-ink focus-visible:border-accent focus-visible:outline-none"
      >
        {m.filter.button}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-lg"
        >
          <p className="px-2 pt-1 pb-2 text-xs text-muted">{m.filter.hint}</p>
          {FILTER_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              role="menuitem"
              onClick={() => {
                onPick(filterHashtag(name));
                setOpen(false);
              }}
              className="flex w-full items-baseline justify-between gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-paper"
            >
              <span className="font-medium">{filterHashtag(name)}</span>
              <span className="text-xs text-muted">{m.filter.names[name]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
