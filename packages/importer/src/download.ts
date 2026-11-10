import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { RAW_DIR, SOURCES } from "./paths";

await mkdir(RAW_DIR, { recursive: true });
for (const [name, { file, url }] of Object.entries(SOURCES)) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${name}: HTTP ${res.status} for ${url}`);
  const dest = join(RAW_DIR, file);
  await pipeline(Readable.fromWeb(res.body as ReadableStream), createWriteStream(dest));
  console.log(`${name}: saved ${dest}`);
}
