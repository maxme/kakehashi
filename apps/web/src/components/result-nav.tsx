"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The list page a word was opened from, and the word's page, so "back to the results" can go
 * back in history when the list is the previous entry.
 */
const FROM_LIST_KEY = "kakehashi:from-list";
type FromList = { list: string; word: string };

/** Path and query of a URL, normalised so links and `location` compare equal. */
const pathOf = (href: string) => {
  const url = new URL(href, window.location.href);
  return `${url.pathname}${url.search}`;
};

function readFromList(): FromList | null {
  try {
    return JSON.parse(sessionStorage.getItem(FROM_LIST_KEY) ?? "null") as FromList | null;
  } catch {
    return null;
  }
}

function writeFromList(value: FromList | null) {
  try {
    if (value) sessionStorage.setItem(FROM_LIST_KEY, JSON.stringify(value));
    else sessionStorage.removeItem(FROM_LIST_KEY);
  } catch {
    // Storage blocked: the back link then opens the list as a new page.
  }
}

/**
 * Selects a search result: shown beside the list on wide screens, instead of it on phones.
 * Opening a word from the list adds a history entry (`replace` false), so the phone's back
 * button returns to the list; moving between words once one is open replaces it, so arrow keys
 * do not fill the history.
 */
export function ResultLink({
  selected,
  href,
  replace,
  children,
}: {
  selected: boolean;
  href: string;
  replace: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      replace={replace}
      onClick={() => {
        const current = pathOf(window.location.href);
        if (!replace) writeFromList({ list: current, word: pathOf(href) });
        else {
          // Moving to another word replaces the open one: the list is still one step back.
          const from = readFromList();
          if (from?.word === current) writeFromList({ ...from, word: pathOf(href) });
        }
      }}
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

/**
 * Link back to the results list (phones). When the word was opened from that list, it goes
 * back in history instead of adding an entry, so the back button does not return to the word.
 */
export function BackToList({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        const from = readFromList();
        writeFromList(null);
        if (from?.list === pathOf(href) && from.word === pathOf(window.location.href)) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      {children}
    </Link>
  );
}
