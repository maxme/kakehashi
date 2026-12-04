"use client";

import type { DictionaryFile, KanjiFile, Lang, StaticEntry, StaticKanji } from "@kakehashi/core";
import { useEffect, useState } from "react";
import { fetchDataText } from "./data-files";

// The data files are written by `pnpm export:static` into public/data (see packages/importer).
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// Set at build time to a new value on every deploy (see .github/workflows/pages.yml).
const DATA_VERSION = process.env.NEXT_PUBLIC_DATA_VERSION ?? "dev";
const SITE = { basePath: BASE_PATH, version: DATA_VERSION };

/** The page's side of the search worker (dictionary.worker.ts): requests and their answers. */
type Answer = { rid: number; ok: boolean; result?: unknown; error?: string };
let worker: Worker | null = null;
let nextRequest = 1;
const waiting = new Map<
  number,
  { resolve: (value: unknown) => void; reject: (e: Error) => void }
>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL("./dictionary.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<Answer>) => {
      const answer = event.data;
      const pending = waiting.get(answer.rid);
      if (!pending) return;
      waiting.delete(answer.rid);
      if (answer.ok) pending.resolve(answer.result);
      else pending.reject(new Error(answer.error ?? "the search failed"));
    };
    worker.postMessage({ rid: 0, op: "init", site: SITE });
  }
  return worker;
}

function ask<T>(request: { op: string } & Record<string, unknown>): Promise<T> {
  const w = getWorker();
  const rid = nextRequest++;
  return new Promise<T>((resolve, reject) => {
    waiting.set(rid, { resolve: (v) => resolve(v as T), reject });
    w.postMessage({ ...request, rid });
  });
}

/** Starts loading the dictionary now, so the first search does not wait for it. */
export function prefetchDictionary(): void {
  if (typeof window === "undefined") return;
  const start = () => void ask({ op: "load" }).catch(() => undefined);
  if ("requestIdleCallback" in window) window.requestIdleCallback(start);
  else setTimeout(start, 0);
}

export type SearchOutcome = Awaited<ReturnType<typeof runSearch>>;

/** Searches the dictionary (in the worker). */
export function runSearch(q: string, lang: Lang) {
  return ask<{
    query: import("@kakehashi/core").NormalizedQuery;
    results: import("@kakehashi/core").SearchResult[];
  }>({ op: "search", q, lang });
}

/** Words for suggestions while typing (see suggestEntries in @kakehashi/core). */
export function runSuggest(q: string, lang: Lang) {
  return ask<{ entryId: number; kanji: string | null; reading: string }[]>({
    op: "suggest",
    q,
    lang,
  });
}

/** A word with its details (sentences, expressions, furigana), or null when it is unknown. */
export function loadEntry(id: number): Promise<StaticEntry | null> {
  return ask<StaticEntry | null>({ op: "entry", id });
}

type Loaded<T> = { value: T | null; error: string | null };

/** The search for `input`; `value` is null while there is nothing to search or no answer yet. */
export function useSearch(input: string, lang: Lang): Loaded<SearchOutcome> {
  const [state, setState] = useState<Loaded<SearchOutcome>>({ value: null, error: null });
  useEffect(() => {
    if (!input) {
      setState({ value: null, error: null });
      return;
    }
    let alive = true;
    runSearch(input, lang).then(
      (value) => alive && setState({ value, error: null }),
      (e: unknown) => alive && setState({ value: null, error: String(e) }),
    );
    return () => {
      alive = false;
    };
  }, [input, lang]);
  return state;
}

/** A word with its details, loaded when `id` is known. */
export function useEntry(id: number | undefined): Loaded<StaticEntry> {
  const [state, setState] = useState<Loaded<StaticEntry>>({ value: null, error: null });
  useEffect(() => {
    if (id === undefined) return;
    let alive = true;
    loadEntry(id).then(
      (value) => alive && setState({ value, error: null }),
      (e: unknown) => alive && setState({ value: null, error: String(e) }),
    );
    return () => {
      alive = false;
    };
  }, [id]);
  return state;
}

let kanji: Promise<Map<string, StaticKanji>> | null = null;

/** Downloads the kanji once per page load, keyed by character. */
export function loadKanji(): Promise<Map<string, StaticKanji>> {
  kanji ??= fetchDataText("kanji.json", SITE).then((text) => {
    const file = JSON.parse(text) as KanjiFile;
    return new Map(file.kanji.map((k) => [k.literal, k]));
  });
  return kanji;
}

/** The kanji file is large, so it is only downloaded when `needed`. */
export function useKanji(needed: boolean): Loaded<Map<string, StaticKanji>> {
  const [state, setState] = useState<Loaded<Map<string, StaticKanji>>>({
    value: null,
    error: null,
  });
  useEffect(() => {
    if (!needed) return;
    let alive = true;
    loadKanji().then(
      (value) => alive && setState({ value, error: null }),
      (e: unknown) => alive && setState({ value: null, error: String(e) }),
    );
    return () => {
      alive = false;
    };
  }, [needed]);
  return state;
}

export type { DictionaryFile };
