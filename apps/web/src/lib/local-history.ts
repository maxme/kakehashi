import type { GlossLang } from "@kakehashi/db";
import { trpc } from "./trpc";

// Searches made while signed out are kept in this browser and sent to the account at sign-in.

const KEY = "kakehashi:history";
const MAX = 200;

export interface LocalSearch {
  query: string;
  lang: GlossLang;
  createdAt: string;
}

export function readLocalHistory(): LocalSearch[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as LocalSearch[]) : [];
  } catch {
    return [];
  }
}

export function recordLocalSearch(query: string, lang: GlossLang) {
  const items = readLocalHistory();
  if (items[0]?.query === query && items[0]?.lang === lang) return;
  items.unshift({ query, lang, createdAt: new Date().toISOString() });
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
  } catch {
    // Storage full or blocked: the search simply is not kept.
  }
}

export function clearLocalHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

/** Moves the searches kept in this browser into the signed-in account, then forgets them here. */
export async function syncLocalHistory() {
  const items = readLocalHistory();
  if (items.length === 0) return;
  await trpc.history.sync.mutate({
    items: items.map((i) => ({ query: i.query, lang: i.lang, createdAt: new Date(i.createdAt) })),
  });
  clearLocalHistory();
}
