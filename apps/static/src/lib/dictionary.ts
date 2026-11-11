"use client";

import {
  buildDictionaryIndex,
  type DictionaryFile,
  type DictionaryIndex,
  decodeEntry,
  type KanjiFile,
  type StaticKanji,
} from "@kakehashi/core";
import { useEffect, useState } from "react";

// The JSON files are written by `pnpm export:static` into public/data (see packages/importer).
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DICTIONARY_URL = `${BASE_PATH}/data/dictionary.json`;
const KANJI_URL = `${BASE_PATH}/data/kanji.json`;

let dictionary: Promise<DictionaryIndex> | null = null;
let kanji: Promise<Map<string, StaticKanji>> | null = null;

/** Downloads and indexes the dictionary once per page load. */
export function loadDictionary(): Promise<DictionaryIndex> {
  dictionary ??= fetch(DICTIONARY_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`${DICTIONARY_URL}: ${r.status}`);
      return r.json() as Promise<DictionaryFile>;
    })
    .then((file) => buildDictionaryIndex(file.entries.map(decodeEntry)));
  return dictionary;
}

/** Downloads the kanji once per page load, keyed by character. */
export function loadKanji(): Promise<Map<string, StaticKanji>> {
  kanji ??= fetch(KANJI_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`${KANJI_URL}: ${r.status}`);
      return r.json() as Promise<KanjiFile>;
    })
    .then((file) => new Map(file.kanji.map((k) => [k.literal, k])));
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
