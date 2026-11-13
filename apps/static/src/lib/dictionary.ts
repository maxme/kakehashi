"use client";

import {
  buildDictionaryIndex,
  type DictionaryFile,
  type DictionaryIndex,
  decodeEntry,
  type KanjiFile,
  restoreDictionaryIndex,
  type StaticKanji,
  serializeDictionaryIndex,
} from "@kakehashi/core";
import { useEffect, useState } from "react";

// The JSON files are written by `pnpm export:static` into public/data (see packages/importer).
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// Set at build time to a new value on every deploy (see .github/workflows/pages.yml).
const DATA_VERSION = process.env.NEXT_PUBLIC_DATA_VERSION ?? "dev";
const CACHE_NAME = "kakehashi-data";

let dictionary: Promise<DictionaryIndex> | null = null;
let kanji: Promise<Map<string, StaticKanji>> | null = null;

async function openCache(): Promise<Cache | null> {
  try {
    // Asks the browser not to evict the cache when storage runs low.
    void navigator.storage?.persist?.();
    return await caches.open(CACHE_NAME);
  } catch {
    // No Cache Storage here (e.g. some private modes): the files are downloaded every time.
    return null;
  }
}

/**
 * Downloads a data file and keeps it in the browser until the next deploy. The URL carries the
 * deploy version; once a new version is stored, the files of earlier deploys are removed.
 */
async function fetchDataFile<T>(name: string): Promise<T> {
  const key = new URL(`${BASE_PATH}/data/${name}?v=${DATA_VERSION}`, location.href).href;
  const cache = DATA_VERSION === "dev" ? null : await openCache();
  const cached = await cache?.match(key);
  if (cached) return cached.json() as Promise<T>;

  const response = await fetch(key);
  if (!response.ok) throw new Error(`${key}: ${response.status}`);
  if (cache) {
    try {
      await cache.put(key, response.clone());
      for (const request of await cache.keys()) {
        if (request.url !== key && request.url.includes(`/data/${name}?`)) {
          await cache.delete(request);
        }
      }
    } catch {
      // Storage full or blocked: the file still loads, it is just downloaded again next time.
    }
  }
  return response.json() as Promise<T>;
}

const INDEX_DB = "kakehashi-index";
const INDEX_STORE = "index";

/** Opens the IndexedDB where the built search index is kept; null when unavailable. */
function openIndexDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(INDEX_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(INDEX_STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** The saved index text, when it was built from this deploy's data. */
async function readSavedIndex(): Promise<string | null> {
  const db = await openIndexDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const request = db.transaction(INDEX_STORE).objectStore(INDEX_STORE).get("index");
      request.onsuccess = () => {
        const saved = request.result as { version: string; text: string } | undefined;
        resolve(saved?.version === DATA_VERSION ? saved.text : null);
        db.close();
      };
      request.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

/** Keeps the index text for the next visit; a failure only means building it again. */
async function saveIndex(text: string): Promise<void> {
  const db = await openIndexDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(INDEX_STORE, "readwrite");
      tx.objectStore(INDEX_STORE).put({ version: DATA_VERSION, text }, "index");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

/**
 * Loads the dictionary once per page load. The search index is built from the entries (slow),
 * so it is kept in IndexedDB for this deploy's data and restored on later visits; the data file
 * itself is still read, since the entries are needed to show results.
 */
export function loadDictionary(): Promise<DictionaryIndex> {
  dictionary ??= (async () => {
    const file = await fetchDataFile<DictionaryFile>("dictionary.json");
    const readings = new Map(file.kanjiReadings);
    const entries = file.entries.map((e) => decodeEntry(e, readings));
    const keep = DATA_VERSION !== "dev";
    const saved = keep ? await readSavedIndex() : null;
    if (saved !== null) return restoreDictionaryIndex(saved, entries);
    const index = buildDictionaryIndex(entries);
    if (keep) setTimeout(() => void saveIndex(serializeDictionaryIndex(index)), 0);
    return index;
  })();
  return dictionary;
}

/** Downloads the kanji once per page load, keyed by character. */
export function loadKanji(): Promise<Map<string, StaticKanji>> {
  kanji ??= fetchDataFile<KanjiFile>("kanji.json").then(
    (file) => new Map(file.kanji.map((k) => [k.literal, k])),
  );
  return kanji;
}

type Loaded<T> = { value: T | null; error: string | null };

/** Loads once `load` is given (null: nothing to load yet). */
function useLoaded<T>(load: (() => Promise<T>) | null): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({ value: null, error: null });
  useEffect(() => {
    if (!load) return;
    let alive = true;
    load().then(
      (value) => alive && setState({ value, error: null }),
      (e: unknown) => alive && setState({ value: null, error: String(e) }),
    );
    return () => {
      alive = false;
    };
  }, [load]);
  return state;
}

export const useDictionary = () => useLoaded(loadDictionary);
/** The kanji file is large, so it is only downloaded when `needed`. */
export const useKanji = (needed: boolean) => useLoaded(needed ? loadKanji : null);
