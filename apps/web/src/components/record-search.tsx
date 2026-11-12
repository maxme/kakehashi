"use client";

import type { GlossLang } from "@kakehashi/db";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { recordLocalSearch } from "@/lib/local-history";
import { trpc } from "@/lib/trpc";

/** A query counts as a search once it has stopped changing for this long (not per keystroke). */
const SETTLE_MS = 1500;

/** Saves the current search to the account, or to this browser while signed out. */
export function RecordSearch({ query, lang }: { query: string; lang: GlossLang }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      const { data: session } = await authClient.getSession();
      if (session) await trpc.history.record.mutate({ query, lang }).catch(() => undefined);
      else recordLocalSearch(query, lang);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [query, lang]);
  return null;
}
