import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { FREQUENCY_SOURCES, MIRROR_DIR, RAW_DIR } from "./paths";

const run = promisify(execFile);
const ATTEMPTS = 4;
const RETRY_MS = 30_000;

/** Downloads the frequency lists and extracts them under data/raw (needs `unzip`). */
for (const [name, { url, zip, dir }] of Object.entries(FREQUENCY_SOURCES)) {
  const archive = join(RAW_DIR, zip);
  await mkdir(dirname(archive), { recursive: true });
  const mirror = join(MIRROR_DIR, zip);
  if (existsSync(mirror)) {
    // Committed copy: the NINJAL and Jiten servers are not reachable from GitHub Actions runners.
    await copyFile(mirror, archive);
    console.log(`${name}: copied from ${mirror}`);
  } else {
    await fetchWithRetry(url, archive);
  }
  const target = join(RAW_DIR, dir);
  await mkdir(target, { recursive: true });
  await run("unzip", ["-q", "-o", archive, "-d", target]);
  console.log(`${name}: extracted to ${target}`);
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
