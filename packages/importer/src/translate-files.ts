import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Db } from "@kakehashi/db";
import { type Candidate, entryInput, parseResponse, SYSTEM, save } from "./translate";

/**
 * Translation through files, for a translator that is not an HTTP server (a person, or an
 * agent such as Claude Code): `exportBatches` writes the instructions and numbered batches
 * of entries; the translator writes `out-NNN.json` next to each `batch-NNN.json`, in the
 * same JSON shape a model returns; `importBatches` validates and saves them.
 */
export async function exportBatches(
  dir: string,
  entries: Candidate[],
  size = 100,
  system = SYSTEM,
) {
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "INSTRUCTIONS.md"), `${system}\n`);
  let count = 0;
  for (let i = 0; i < entries.length; i += size) {
    const group = entries.slice(i, i + size);
    const name = `batch-${String(++count).padStart(3, "0")}.json`;
    await writeFile(
      join(dir, name),
      JSON.stringify({ input: group.map(entryInput), candidates: group }, null, 1),
    );
  }
  return count;
}

export async function importBatches(db: Db, dir: string, model: string, lang: "en" | "fr" = "fr") {
  let saved = 0;
  let rejected = 0;
  let missing = 0;
  const batches = (await readdir(dir)).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
  for (const name of batches) {
    const { candidates } = JSON.parse(await readFile(join(dir, name), "utf8")) as {
      candidates: Candidate[];
    };
    let output: string;
    try {
      output = await readFile(join(dir, name.replace("batch-", "out-")), "utf8");
    } catch {
      missing += candidates.length;
      continue;
    }
    const result = parseResponse(output, candidates);
    await save(db, model, result.translations, lang);
    saved += result.translations.length;
    rejected += result.rejected.length;
  }
  return { saved, rejected, missing };
}
