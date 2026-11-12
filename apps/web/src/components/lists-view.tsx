"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type ListItem = { id: number; name: string; isDefault: boolean; count: number };

/** The signed-in user's lists: open, create and delete. */
export function ListsView({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const couldNotLoad = m.account.couldNotLoadLists;
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [lists, setLists] = useState<ListItem[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      trpc.lists.list
        .query()
        .then(setLists)
        .catch(() => setError(couldNotLoad)),
    [couldNotLoad],
  );

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  if (isPending) return <p className="text-muted">{m.account.loading}</p>;
  if (!signedIn) return <SignInPrompt message={m.account.signInLists} lang={lang} />;

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await trpc.lists.create
      .mutate({ name: trimmed })
      .catch(() => setError(m.account.couldNotCreate));
    setName("");
    load();
  }

  async function remove(list: ListItem) {
    if (!window.confirm(m.lists.confirmDelete(list.name))) return;
    await trpc.lists.delete.mutate({ id: list.id }).catch(() => setError(m.account.couldNotDelete));
    load();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={create} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder={m.lists.newListName}
          aria-label={m.lists.newListName}
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="rounded-full bg-accent px-4 py-2 font-medium text-paper disabled:opacity-50"
        >
          {m.account.create}
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {lists === null ? (
        <p className="text-muted">{m.account.loading}</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {lists.map((list) => (
            <li key={list.id} className="flex items-center gap-4 px-4 py-3">
              <Link href={`/lists/${list.id}`} className="flex-1 font-medium hover:text-accent">
                {list.name}
              </Link>
              <span className="text-sm text-muted">{m.account.words(list.count)}</span>
              {!list.isDefault && (
                <button
                  type="button"
                  onClick={() => remove(list)}
                  className="text-sm text-muted hover:text-red-600"
                >
                  {m.lists.delete}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
