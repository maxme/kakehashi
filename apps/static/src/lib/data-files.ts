/**
 * Fetches a data file of the static site (see packages/importer, export-static) and keeps it in
 * the browser until the next deploy. The URL carries the deploy version; once a new version is
 * stored, the files of earlier deploys are removed. Used by the search worker and the page.
 */
const CACHE_NAME = "kakehashi-data";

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

/** The response for a data file: from the browser's cache when this deploy stored it. */
async function fetchDataResponse(
  name: string,
  { basePath, version }: { basePath: string; version: string },
) {
  const key = new URL(`${basePath}/data/${name}?v=${version}`, location.href).href;
  const cache = version === "dev" ? null : await openCache();
  const cached = await cache?.match(key);
  if (cached) return cached;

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
  return response;
}

/** A binary data file (see core/binary), as bytes. */
export async function fetchDataBytes(
  name: string,
  site: { basePath: string; version: string },
): Promise<ArrayBuffer> {
  return (await fetchDataResponse(name, site)).arrayBuffer();
}

/** A JSON data file, as text. */
export async function fetchDataText(
  name: string,
  site: { basePath: string; version: string },
): Promise<string> {
  return (await fetchDataResponse(name, site)).text();
}
