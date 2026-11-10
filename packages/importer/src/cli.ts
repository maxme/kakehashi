import { createReadStream } from "node:fs";
import { join } from "node:path";
import { createGunzip } from "node:zlib";
import { createDb, type Db } from "@kakehashi/db";
import { parseJmdict } from "./jmdict";
import { parseKanjidic } from "./kanjidic";
import { parseKanjiVg } from "./kanjivg";
import { loadJmdict } from "./load-jmdict";
import { loadKanji } from "./load-kanji";
import { RAW_DIR, SOURCES } from "./paths";

/** Decoded text of a downloaded source, gunzipped when needed. */
function read(source: keyof typeof SOURCES): AsyncIterable<string> {
  const file = join(RAW_DIR, SOURCES[source].file);
  const stream = createReadStream(file);
  return (file.endsWith(".gz") ? stream.pipe(createGunzip()) : stream).setEncoding("utf8");
}

const COMMANDS: Record<string, (db: Db) => Promise<number>> = {
  jmdict: (db) => loadJmdict(db, parseJmdict(read("jmdict"))),
  kanji: (db) => loadKanji(db, parseKanjidic(read("kanjidic")), parseKanjiVg(read("kanjivg"))),
};

const [command] = process.argv.slice(2);
const names = command === "all" ? Object.keys(COMMANDS) : [command ?? ""];
if (!names.every((n) => n in COMMANDS)) {
  console.error(`Usage: cli.ts <${[...Object.keys(COMMANDS), "all"].join("|")}>`);
  process.exit(1);
}

const db = createDb();
for (const name of names) {
  const started = Date.now();
  const count = await COMMANDS[name]?.(db);
  console.log(`${name}: ${count} rows in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}
await db.$client.end();
