import { fileURLToPath } from "node:url";
import { createDb } from "@kakehashi/db";
import { writeStaticFiles } from "./export-static";

// Usage: pnpm export:static   (env: DATABASE_URL, STATIC_OUT, SENTENCES_PER_ENTRY)
const outDir = fileURLToPath(
  new URL(process.env.STATIC_OUT ?? "../../../apps/static/public/data/", import.meta.url),
);
const sentencesPerEntry = Number(process.env.SENTENCES_PER_ENTRY ?? 3);

const result = await writeStaticFiles(createDb(), outDir, sentencesPerEntry);
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
console.log(
  `${result.entries} entries (${mb(result.dictionaryBytes)}), ${result.kanji} kanji (${mb(result.kanjiBytes)}) → ${outDir}`,
);
process.exit(0);
