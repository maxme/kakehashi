"use client";

import { FILTER_NAMES, type FilterName, filterHashtag, type Lang } from "@kakehashi/core";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { messages } from "@/lib/i18n";

/** The filters of an open menu, in order. */
const menuItems = (menu: HTMLElement | null) => [
  ...(menu?.querySelectorAll<HTMLElement>("[role=menuitemcheckbox]") ?? []),
];

/**
 * Button beside the search box: lists the part-of-speech filters and adds the chosen hashtag
 * (#noun, #exp…) to the search text, or removes it when it is already there. The button shows
 * how many filters the search has. ↑/↓, Home and End move between the filters.
 */
export function FilterMenu({
  lang,
  active,
  onToggle,
}: {
  lang: Lang;
  /** The filters already in the search text. */
  active: FilterName[];
  onToggle: (name: FilterName) => void;
}) {
  const m = messages(lang);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus the first filter, so the menu is usable from the keyboard right away.
    menuItems(menu.current)[0]?.focus();
    const onPointer = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const onMenuKey = (e: KeyboardEvent) => {
    const all = menuItems(menu.current);
    const index = all.indexOf(document.activeElement as HTMLElement);
    const target =
      e.key === "ArrowDown"
        ? all[(index + 1) % all.length]
        : e.key === "ArrowUp"
          ? all[(index - 1 + all.length) % all.length]
          : e.key === "Home"
            ? all[0]
            : e.key === "End"
              ? all[all.length - 1]
              : null;
    if (target) {
      e.preventDefault();
      target.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setOpen(false);
      if (e.key === "Escape") button.current?.focus();
    }
  };

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`h-10 rounded-full border bg-surface px-4 text-sm shadow-sm transition hover:border-accent hover:text-ink focus-visible:border-accent focus-visible:outline-none ${
          active.length > 0 ? "border-accent text-accent" : "border-line text-muted"
        }`}
      >
        {m.filter.button}
        {active.length > 0 && (
          <span className="ml-1.5 inline-flex size-5 items-center justify-center rounded-full bg-accent text-xs font-semibold text-paper">
            <span aria-hidden>{active.length}</span>
            <span className="sr-only">{m.filter.active(active.length)}</span>
          </span>
        )}
      </button>
      {open && (
        <div
          ref={menu}
          role="menu"
          aria-label={m.filter.button}
          onKeyDown={onMenuKey}
          className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-lg"
        >
          <p className="px-2 pt-1 pb-2 text-xs text-muted">{m.filter.hint}</p>
          {FILTER_NAMES.map((name) => {
            const on = active.includes(name);
            return (
              <button
                key={name}
                type="button"
                role="menuitemcheckbox"
                aria-checked={on}
                tabIndex={-1}
                onClick={() => {
                  onToggle(name);
                  setOpen(false);
                }}
                className={`flex w-full items-baseline justify-between gap-3 rounded-xl px-2 py-2 text-left transition outline-none hover:bg-paper focus-visible:bg-accent-soft ${
                  on ? "text-accent" : ""
                }`}
              >
                <span className="font-medium">
                  <span aria-hidden className={`mr-1.5 inline-block w-3 ${on ? "" : "invisible"}`}>
                    ✓
                  </span>
                  {filterHashtag(name)}
                </span>
                <span className="text-xs text-muted">{m.filter.names[name]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
