"use client";

import type { Lang } from "@kakehashi/core";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";

const PAGE = 50;

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  createdAt: string | Date;
};

/** The user list of the admin page, with role, ban and delete actions (Better Auth admin API). */
export function AdminUsers({ lang, selfId }: { lang: Lang; selfId: string }) {
  const m = messages(lang).admin;
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (offset: number, append: boolean) => {
      setLoading(true);
      const res = await authClient.admin.listUsers({
        query: {
          limit: PAGE,
          offset,
          sortBy: "createdAt",
          sortDirection: "desc",
          ...(query
            ? { searchValue: query, searchField: "email", searchOperator: "contains" }
            : {}),
        },
      });
      setLoading(false);
      if (res.error) {
        setError(m.error);
        return;
      }
      setError(null);
      setTotal(res.data.total);
      setUsers((current) => (append ? [...current, ...res.data.users] : res.data.users));
    },
    [query, m.error],
  );

  useEffect(() => {
    load(0, false);
  }, [load]);

  /** Runs one admin action, then reloads the list from the start. */
  async function act(action: () => Promise<{ error?: { message?: string } | null }>) {
    const res = await action();
    if (res.error) setError(res.error.message ?? m.error);
    else {
      setError(null);
      await load(0, false);
    }
  }

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(search.trim());
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSearch} className="flex gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={m.search}
          aria-label={m.search}
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-base outline-none focus:border-accent"
        />
      </form>
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      {!loading && users.length === 0 && <p className="text-muted">{m.empty}</p>}
      <ul className="divide-y divide-line rounded-xl border border-line">
        {users.map((u) => {
          const self = u.id === selfId;
          const isAdmin = u.role === "admin";
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {u.name} {self && <span className="text-muted">({m.you})</span>}
                </p>
                <p className="truncate text-sm text-muted">{u.email}</p>
                <p className="mt-1 flex gap-2 text-xs">
                  <span className="rounded bg-accent/10 px-1.5 py-0.5 text-accent">
                    {isAdmin ? m.admin : m.user}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 ${u.banned ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300" : "bg-line/50 text-muted"}`}
                  >
                    {u.banned ? m.banned : m.active}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <button
                  type="button"
                  disabled={self}
                  onClick={() =>
                    act(() =>
                      authClient.admin.setRole({ userId: u.id, role: isAdmin ? "user" : "admin" }),
                    )
                  }
                  className="rounded-full border border-line px-3 py-1 hover:border-accent disabled:opacity-40"
                >
                  {isAdmin ? m.removeAdmin : m.makeAdmin}
                </button>
                <button
                  type="button"
                  disabled={self}
                  onClick={() =>
                    act(() =>
                      u.banned
                        ? authClient.admin.unbanUser({ userId: u.id })
                        : authClient.admin.banUser({ userId: u.id }),
                    )
                  }
                  className="rounded-full border border-line px-3 py-1 hover:border-accent disabled:opacity-40"
                >
                  {u.banned ? m.unban : m.ban}
                </button>
                <button
                  type="button"
                  disabled={self}
                  onClick={() => {
                    if (window.confirm(m.confirmRemove(u.email)))
                      act(() => authClient.admin.removeUser({ userId: u.id }));
                  }}
                  className="rounded-full border border-line px-3 py-1 text-red-700 hover:border-red-700 disabled:opacity-40 dark:text-red-400"
                >
                  {m.remove}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {users.length < total && (
        <button
          type="button"
          disabled={loading}
          onClick={() => load(users.length, true)}
          className="rounded-full border border-line px-4 py-2 text-sm hover:border-accent disabled:opacity-40"
        >
          {loading ? m.loading : m.more}
        </button>
      )}
    </div>
  );
}
