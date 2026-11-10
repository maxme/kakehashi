import { createReadStream } from "node:fs";
import { join } from "node:path";
import { createGunzip } from "node:zlib";
import { createDb } from "@kakehashi/db";
import { parseJmdict } from "./jmdict";
import { loadJmdict } from "./load-jmdict";
import { RAW_DIR, SOURCES } from "./paths";

const [command, path] = process.argv.slice(2);

if (command !== "jmdict") {
  console.error("Usage: cli.ts jmdict [path/to/JMdict.gz]");
  process.exit(1);
}

const file = path ?? join(RAW_DIR, SOURCES.jmdict.file);
const stream = createReadStream(file);
const text = (file.endsWith(".gz") ? stream.pipe(createGunzip()) : stream).setEncoding("utf8");

const db = createDb();
const started = Date.now();
const count = await loadJmdict(db, parseJmdict(text));
console.log(`jmdict: ${count} entries in ${((Date.now() - started) / 1000).toFixed(1)}s`);
await db.$client.end();
