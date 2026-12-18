import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { FREQUENCY_SOURCES, MIRROR_DIR, RAW_DIR } from "./paths";

const ATTEMPTS = 4;
const RETRY_MS = 30_000;

/**
 * Downloads the frequency zips that are not committed in data/mirror (the importer reads them
 * from there, with `unzip -p`, so nothing is extracted).
 */
for (const [name, { url, zip }] of Object.entries(FREQUENCY_SOURCES)) {
  if (existsSync(join(MIRROR_DIR, zip))) {
    console.log(`${name}: already in ${MIRROR_DIR}, nothing to download`);
    continue;
  }
  const archive = join(RAW_DIR, zip);
  await mkdir(dirname(archive), { recursive: true });
  await fetchWithRetry(url, archive);
}

// ftp and web servers often time out from CI runners: retry before giving up.
async function fetchWithRetry(url: string, dest: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
      console.log(`saved ${dest}`);
      return;
    } catch (error) {
      if (attempt === ATTEMPTS) throw new Error(`${url}: ${(error as Error).message}`);
      console.log(`download of ${url} failed (attempt ${attempt}), retrying in 30 s`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
}
