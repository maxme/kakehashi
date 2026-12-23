"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";
import { type LocalSearch, readLocalHistory } from "@/lib/local-history";
import { trpc } from "@/lib/trpc";

const COUNT = 4;

type Recent = { query: string; key: string };
type Saved = { entryId: number; reading: string; kanji: string | null };

/**
 * The visitor's own recent searches and saved words, shown above the examples. Read in the
 * browser only (the account's data, or this browser's history), so nothing personal is rendered
 * on the server or cached with the page. Renders nothing for a first visit.
 */
export function PersonalHome({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = Boolean(session);
  const [recent, setRecent] = useState<Recent[] | null>(null);
  const [saved, setSaved] = useState<Saved[]>([]);

  useEffect(() => {
    if (isPending) return;
    let cancelled = false;
    async function load() {
      if (signedIn) {
        const [history, lists] = await Promise.all([
          trpc.history.list.query({ limit: COUNT }).catch(() => []),
          trpc.lists.list.query().catch(() => []),
        ]);
        const first = lists[0];
        const words = first
          ? await trpc.lists.entries.query({ id: first.id, lang }).catch(() => [])
          : [];
        if (cancelled) return;
        setRecent(history.map((h, i) => ({ query: h.query, key: `${h.query}-${i}` })));
        setSaved(words.slice(0, COUNT));
      } else {
        const local: LocalSearch[] = readLocalHistory().slice(0, COUNT);
        if (cancelled) return;
        setRecent(local.map((l, i) => ({ query: l.query, key: `${l.query}-${i}` })));
        setSaved([]);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isPending, signedIn, lang]);

  if (!recent || (recent.length === 0 && saved.length === 0)) return null;

  return (
    <div className="mb-6 space-y-4">
      {recent.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            {m.recentSearches}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <li key={r.key}>
                <Link
                  href={`/search?q=${encodeURIComponent(r.query)}`}
                  className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-sm hover:text-accent"
                >
                  {r.query}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {saved.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            {m.savedWords}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {saved.map((w) => (
              <li key={w.entryId}>
                <Link
                  href={`/search?q=${encodeURIComponent(w.reading)}&id=${w.entryId}`}
                  className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-sm hover:text-accent"
                >
                  {w.kanji ?? w.reading}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
