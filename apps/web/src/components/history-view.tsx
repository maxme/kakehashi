"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { clearLocalHistory, type LocalSearch, readLocalHistory } from "@/lib/local-history";
import { trpc } from "@/lib/trpc";

type Row = { id?: number; query: string; lang: string | null; createdAt: Date | string };

/** Recent searches: from the account when signed in, otherwise from this browser. */
export function HistoryView({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [rows, setRows] = useState<Row[] | null>(null);

  const load = useCallback(async () => {
    if (signedIn) {
      setRows(await trpc.history.list.query({ limit: 200 }).catch(() => []));
    } else {
      setRows(readLocalHistory().map((l: LocalSearch) => ({ ...l })));
    }
  }, [signedIn]);

  useEffect(() => {
    if (!isPending) load();
  }, [isPending, load]);

  async function clear() {
    if (!window.confirm(m.lists.confirmClearHistory)) return;
    if (signedIn) await trpc.history.clear.mutate();
    else clearLocalHistory();
    load();
  }

  if (isPending || rows === null) return <p className="text-muted">{m.account.loading}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-3xl font-bold">{m.account.historyTitle}</h1>
        {rows.length > 0 && (
          <button type="button" onClick={clear} className="text-sm text-muted hover:text-red-600">
            {m.lists.clearHistory}
          </button>
        )}
      </div>
      {!signedIn && <SignInPrompt message={m.auth.historyLocal} lang={lang} />}
      {rows.length === 0 ? (
        <p className="text-muted">{m.account.noSearches}</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {rows.map((r, i) => (
            <li key={r.id ?? `${r.query}-${i}`} className="flex items-center gap-4 px-4 py-3">
              <Link
                href={`/search?q=${encodeURIComponent(r.query)}`}
                className="flex-1 font-medium hover:text-accent"
              >
                {r.query}
              </Link>
              <span className="text-xs uppercase text-muted">{r.lang}</span>
              <time className="text-sm text-muted" dateTime={new Date(r.createdAt).toISOString()}>
                {new Date(r.createdAt).toLocaleString()}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
