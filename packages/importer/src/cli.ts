import { execFile } from "node:child_process";
import { createReadStream } from "node:fs";
import { join } from "node:path";
import { PassThrough, type Readable } from "node:stream";
import { promisify } from "node:util";
import { createGunzip } from "node:zlib";
import { createDb, type Db } from "@kakehashi/db";
import tar from "tar-stream";
import bunzip2 from "unbzip2-stream";
import { parseJmdict } from "./jmdict";
import { applyKanjiTranslations } from "./kanji-translations";
import { parseKanjidic } from "./kanjidic";
import { parseKanjiVg } from "./kanjivg";
import {
  type FrequencyTerm,
  loadFrequencies,
  parseBccwjNewspapers,
  parseYomitanFrequency,
} from "./load-frequency";
import { loadFurigana } from "./load-furigana";
import { loadJlpt } from "./load-jlpt";
import { loadJmdict } from "./load-jmdict";
import { loadKanji } from "./load-kanji";
import { loadSentences } from "./load-sentences";
import { loadWiktionary } from "./load-wiktionary";
import { applyMachineTranslations } from "./machine-translations";
import {
  BCCWJ_ENTRY,
  FREQUENCY_SOURCES,
  JITEN_ENTRY,
  JITEN_FILES,
  MIRROR_DIR,
  SOURCES,
  sourcePath,
  TRANSLATIONS_DIR,
} from "./paths";
import { loadTranslations } from "./saved-translations";
import { applySentenceTranslations } from "./sentence-translations";
import { parseWiktionaryDump } from "./wiktionary";

type Source = keyof typeof SOURCES;

const execFileAsync = promisify(execFile);

/** One entry of a zip archive in data/mirror (or data/raw), read without extracting it (needs `unzip`). */
async function readZipEntry(zip: string, entry: string): Promise<Buffer> {
  const { stdout } = await execFileAsync("unzip", ["-p", sourcePath(zip), entry], {
    encoding: "buffer",
    maxBuffer: 256 * 1024 * 1024,
  });
  return stdout;
}

/** Decompressed bytes of a source (.gz or .bz2). */
function open(source: Source): Readable {
  const file = sourcePath(SOURCES[source].file);
  const stream = createReadStream(file);
  if (file.endsWith(".gz")) return stream.pipe(createGunzip());
  // unbzip2-stream is an old-style stream (no setEncoding); wrap it in a modern one.
  if (file.endsWith(".bz2")) return stream.pipe(bunzip2()).pipe(new PassThrough());
  return stream;
}

/** Decoded text chunks of a source. */
const read = (source: Source): AsyncIterable<string> => open(source).setEncoding("utf8");

/** Lines of a source; for a tar archive, lines of every file it contains. */
async function* lines(source: Source): AsyncGenerator<string> {
  if (!SOURCES[source].file.includes(".tar")) {
    yield* splitLines(open(source).setEncoding("utf8"));
    return;
  }
  const extract = tar.extract();
  open(source).pipe(extract);
  for await (const entry of extract) {
    yield* splitLines(entry.pipe(new PassThrough()).setEncoding("utf8"));
  }
}

// node:readline's async iterator can throw ERR_USE_AFTER_CLOSE on piped streams.
async function* splitLines(chunks: AsyncIterable<string>): AsyncGenerator<string> {
  let rest = "";
  for await (const chunk of chunks) {
    const parts = (rest + chunk).split(/\r?\n/);
    rest = parts.pop() ?? "";
    yield* parts;
  }
  if (rest) yield rest;
}

const COMMANDS: Record<string, (db: Db) => Promise<number>> = {
  jmdict: async (db) => {
    const count = await loadJmdict(db, parseJmdict(read("jmdict")));
    // The import empties the gloss tables; put the stored machine translations back.
    const machine = await applyMachineTranslations(db);
    if (machine > 0) console.log(`jmdict: ${machine} machine translations re-applied`);
    return count;
  },
  wiktionary: async (db) => {
    const count = await loadWiktionary(db, parseWiktionaryDump(read("jawiktionary")));
    // The import keeps the Japanese notes; the stored machine translations go back on top.
    const machine = await applyMachineTranslations(db);
    if (machine > 0) console.log(`wiktionary: ${machine} machine translations re-applied`);
    return count;
  },
  kanji: async (db) => {
    const count = await loadKanji(
      db,
      parseKanjidic(read("kanjidic")),
      parseKanjiVg(read("kanjivg")),
    );
    // The import resets kanji meanings to KANJIDIC2; put the machine translations back.
    const machine = await applyKanjiTranslations(db);
    if (machine > 0) console.log(`kanji: ${machine} machine translations re-applied`);
    return count;
  },
  // Word frequency per corpus, after jmdict (it ranks the entries that exist): newspapers
  // (BCCWJ) and Jiten's anime and novel lists.
  frequency: async (db) => {
    const bccwj = new TextDecoder("utf-16le").decode(
      await readZipEntry(FREQUENCY_SOURCES.bccwj.zip, BCCWJ_ENTRY),
    );
    let count = await loadFrequencies(db, "newspapers", parseBccwjNewspapers(bccwj));
    for (const [source, zip] of Object.entries(JITEN_FILES)) {
      const json = (await readZipEntry(zip, JITEN_ENTRY)).toString("utf8");
      const terms: FrequencyTerm[] = parseYomitanFrequency(json);
      const stored = await loadFrequencies(db, source, terms);
      console.log(`frequency: ${source} ${stored} entries`);
      count += stored;
    }
    return count;
  },
  // Where each kanji's reading is, per word (JmdictFurigana, CC BY-SA).
  furigana: (db) => loadFurigana(db, lines("jmdictFurigana")),
  // JLPT level per word, from OpenJLPT's vocabulary lists (committed in data/mirror, CC BY-SA 4.0).
  jlpt: (db) => loadJlpt(db, join(MIRROR_DIR, "openjlpt")),
  sentences: async (db) => {
    const count = await loadSentences(db, {
      index: lines("tatoebaIndex"),
      jpn: lines("tatoebaJpn"),
      eng: lines("tatoebaEng"),
      fra: lines("tatoebaFra"),
      jpnFraLinks: lines("tatoebaJpnFraLinks"),
      engFraLinks: lines("tatoebaEngFraLinks"),
    });
    // The import rebuilds the sentences; put the machine translations back.
    const machine = await applySentenceTranslations(db);
    if (machine > 0) console.log(`sentences: ${machine} machine translations re-applied`);
    return count;
  },
  // Saved machine translations (after jmdict and kanji, whose rows they refer to).
  translations: async (db) => {
    const applied = await loadTranslations(db, TRANSLATIONS_DIR);
    return applied.entries + applied.kanji + applied.sentences;
  },
};

const [command] = process.argv.slice(2);
// "all" loads the dictionary sources; word frequency has its own step (import:frequency), run
// after its lists are downloaded.
const names =
  command === "all" ? Object.keys(COMMANDS).filter((n) => n !== "frequency") : [command ?? ""];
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
