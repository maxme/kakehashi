import { createWriteStream, existsSync } from "node:fs";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { MIRROR_DIR, RAW_DIR, SOURCES } from "./paths";

await mkdir(RAW_DIR, { recursive: true });
for (const [name, { file, url }] of Object.entries(SOURCES)) {
  const dest = join(RAW_DIR, file);
  const mirror = join(MIRROR_DIR, file);
  if (existsSync(mirror)) {
    // Committed copy: the EDRDG server is not reachable from GitHub Actions runners.
    await copyFile(mirror, dest);
    console.log(`${name}: copied from ${mirror}`);
    continue;
  }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${name}: HTTP ${res.status} for ${url}`);
  await pipeline(Readable.fromWeb(res.body as ReadableStream), createWriteStream(dest));
  console.log(`${name}: saved ${dest}`);
}
