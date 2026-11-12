"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type ListItem = { id: number; name: string; isDefault: boolean; count: number };

/** Adds or removes a word from the signed-in user's lists. */
export function SaveToLists({ entryId, lang }: { entryId: number; lang: Lang }) {
  const m = messages(lang);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<ListItem[]>([]);
  const [saved, setSaved] = useState<number[]>([]);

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
    <div className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-full border border-line px-3 py-1 text-sm hover:border-accent/40"
      >
        {saved.length > 0 ? m.account.savedIn(saved.length) : m.lists.saveToList}
      </button>
      {open && (
        <ul className="absolute left-0 z-10 mt-2 w-56 space-y-1 rounded-2xl border border-line bg-surface p-2 shadow-lg">
          {lists.map((list) => (
            <li key={list.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-paper">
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
            <Link href="/lists" className="block px-2 py-1.5 text-sm text-accent hover:underline">
              {m.lists.manage}
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
