"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { authClient } from "@/lib/auth-client";
import { trpc } from "@/lib/trpc";

type ListItem = { id: number; name: string; isDefault: boolean; count: number };

/** The signed-in user's lists: open, create and delete. */
export function ListsView() {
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
        .catch(() => setError("Could not load your lists.")),
    [],
  );

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  if (isPending) return <p className="text-muted">Loading…</p>;
  if (!signedIn) return <SignInPrompt message="Sign in to keep lists of words." />;

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await trpc.lists.create
      .mutate({ name: trimmed })
      .catch(() => setError("Could not create the list."));
    setName("");
    load();
  }

  async function remove(list: ListItem) {
    if (!window.confirm(`Delete the list “${list.name}”?`)) return;
    await trpc.lists.delete
      .mutate({ id: list.id })
      .catch(() => setError("Could not delete the list."));
    load();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={create} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="New list name"
          aria-label="New list name"
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="rounded-full bg-accent px-4 py-2 font-medium text-paper disabled:opacity-50"
        >
          Create
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {lists === null ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {lists.map((list) => (
            <li key={list.id} className="flex items-center gap-4 px-4 py-3">
              <Link href={`/lists/${list.id}`} className="flex-1 font-medium hover:text-accent">
                {list.name}
              </Link>
              <span className="text-sm text-muted">
                {list.count} word{list.count === 1 ? "" : "s"}
              </span>
              {!list.isDefault && (
                <button
                  type="button"
                  onClick={() => remove(list)}
                  className="text-sm text-muted hover:text-red-600"
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
