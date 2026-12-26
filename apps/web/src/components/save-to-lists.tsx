"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type ListItem = { id: number; name: string; isDefault: boolean; count: number };

/** Adds or removes a word from the signed-in user's lists. */
export function SaveToLists({
  entryId,
  lang,
  compact = false,
}: {
  entryId: number;
  lang: Lang;
  /** Icon only, for tight rows: the label stays in aria-label and title. */
  compact?: boolean;
}) {
  const m = messages(lang);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<ListItem[]>([]);
  const [saved, setSaved] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close the menu on Escape or a click outside it.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    Promise.all([trpc.lists.list.query(), trpc.lists.containing.query({ entryId })])
      .then(([all, containing]) => {
        if (!alive) return;
        setLists(all);
        setSaved(containing);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [signedIn, entryId]);

  if (isPending) return null;
  if (!signedIn) {
    if (compact)
      return (
        <Link
          href="/login"
          aria-label={m.auth.signInToSave}
          title={m.auth.signInToSave}
          className="flex size-8 items-center justify-center rounded-full border border-line text-muted hover:text-accent"
        >
          <BookmarkIcon />
        </Link>
      );
    return (
      <Link href="/login" className="text-sm text-accent hover:underline">
        {m.auth.signInToSave}
      </Link>
    );
  }

  async function toggle(list: ListItem) {
    const isSaved = saved.includes(list.id);
    const input = { listId: list.id, entryId };
    setSaved((current) =>
      isSaved ? current.filter((id) => id !== list.id) : [...current, list.id],
    );
    try {
      if (isSaved) await trpc.lists.remove.mutate(input);
      else await trpc.lists.add.mutate(input);
    } catch {
      setSaved(await trpc.lists.containing.query({ entryId }).catch(() => saved));
    }
  }

  return (
    <div ref={root} className="relative inline-block">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={compact ? m.lists.saveToList : undefined}
        title={compact ? m.lists.saveToList : undefined}
        onClick={() => setOpen((o) => !o)}
        className={
          compact
            ? `relative flex size-8 items-center justify-center rounded-full border border-line hover:border-accent/40 ${saved.length > 0 ? "text-accent" : "text-muted hover:text-ink"}`
            : "relative rounded-full border border-line px-3 py-1 text-sm after:absolute after:-inset-2 hover:border-accent/40"
        }
      >
        {compact ? (
          <BookmarkIcon filled={saved.length > 0} />
        ) : saved.length > 0 ? (
          m.account.savedIn(saved.length)
        ) : (
          m.lists.saveToList
        )}
      </button>
      {open && (
        <ul className="absolute right-0 z-10 mt-2 w-56 max-w-[calc(100vw-2rem)] space-y-1 rounded-2xl border border-line bg-surface p-2 shadow-lg">
          {lists.map((list) => (
            <li key={list.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-3 text-sm hover:bg-paper sm:py-1.5">
                <input
                  type="checkbox"
                  checked={saved.includes(list.id)}
                  onChange={() => toggle(list)}
                />
                <span className="flex-1 truncate">{list.name}</span>
                <span className="text-xs text-muted">{list.count}</span>
              </label>
            </li>
          ))}
          <li>
            <Link
              href="/lists"
              className="block px-2 py-3 text-sm sm:py-1.5 text-accent hover:underline"
            >
              {m.lists.manage}
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

/** A bookmark outline, filled when the word is saved somewhere. */
export function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-4 stroke-current stroke-2 ${filled ? "fill-current" : "fill-none"}`}
      strokeLinejoin="round"
    >
      <path d="M5 3h14v18l-7-4.5L5 21z" />
    </svg>
  );
}
