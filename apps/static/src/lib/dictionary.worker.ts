/// <reference lib="webworker" />
/**
 * Loads the dictionary and answers searches and word lookups off the page's main thread (see
 * dictionary.ts for the page side). The search index is restored from index.json, which the
 * export builds once, so nothing is indexed in the browser.
 */
import {
  type CompactDetails,
  type DictionaryFile,
  type DictionaryIndex,
  decodeBinary,
  decodeEntry,
  ENTRIES_PER_DETAILS_FILE,
  type Lang,
  restoreDictionaryIndex,
  type StaticEntry,
  searchDictionary,
  suggestEntries,
  withDetails,
} from "@kakehashi/core";
import { fetchDataBytes } from "./data-files";

type Site = { basePath: string; version: string };
type Request =
  | { rid: number; op: "init"; site: Site }
  | { rid: number; op: "load" }
  | { rid: number; op: "search"; q: string; lang: Lang }
  | { rid: number; op: "suggest"; q: string; lang: Lang }
  | { rid: number; op: "entry"; id: number };

let site: Site | null = null;
let index: Promise<DictionaryIndex> | null = null;
const detailFiles = new Map<number, Promise<CompactDetails[]>>();

function load(): Promise<DictionaryIndex> {
  if (!site) throw new Error("the dictionary was not initialised");
  const { basePath, version } = site;
  index ??= Promise.all([
    fetchDataBytes("dictionary.bin", { basePath, version }),
    fetchDataBytes("index.bin", { basePath, version }),
  ]).then(([dictionaryBytes, indexBytes]) => {
    const file = decodeBinary(dictionaryBytes) as DictionaryFile;
    return restoreDictionaryIndex(decodeBinary(indexBytes), file.entries.map(decodeEntry));
  });
  return index;
}

function details(bucket: number): Promise<CompactDetails[]> {
  if (!site) throw new Error("the dictionary was not initialised");
  const { basePath, version } = site;
  let file = detailFiles.get(bucket);
  if (!file) {
    file = fetchDataBytes(`details/${bucket}.bin`, { basePath, version }).then(
      (bytes) => decodeBinary(bytes) as CompactDetails[],
    );
    detailFiles.set(bucket, file);
  }
  return file;
}

async function entry(id: number): Promise<StaticEntry | null> {
  const dictionary = await load();
  const position = dictionary.byId.get(id);
  const base = position === undefined ? undefined : dictionary.entries[position];
  if (position === undefined || !base) return null;
  const records = await details(Math.floor(position / ENTRIES_PER_DETAILS_FILE));
  const record = records.find((r) => r[0] === id);
  return record ? withDetails(base, record) : base;
}

self.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    let result: unknown;
    if (request.op === "init") {
      site = request.site;
      result = null;
    } else if (request.op === "load") {
      await load();
      result = null;
    } else if (request.op === "search") {
      result = searchDictionary(await load(), request.q, { lang: request.lang });
    } else if (request.op === "suggest") {
      const dictionary = await load();
      result = suggestEntries(dictionary, request.q, request.lang).map((i) => {
        const e = dictionary.entries[i] as StaticEntry;
        return {
          entryId: e.id,
          kanji: e.kanji[0]?.text ?? null,
          reading: e.readings[0]?.text ?? "",
        };
      });
    } else {
      result = await entry(request.id);
    }
    self.postMessage({ rid: request.rid, ok: true, result });
  } catch (error) {
    self.postMessage({ rid: request.rid, ok: false, error: String(error) });
  }
};
