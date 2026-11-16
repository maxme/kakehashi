import { parseArgs } from "node:util";
import { createDb } from "@kakehashi/db";
import {
  applyKanjiTranslations,
  exportKanjiBatches,
  findKanjiCandidates,
  importKanjiBatches,
} from "./kanji-translations";
import { applyMachineTranslations } from "./machine-translations";
import { TRANSLATIONS_DIR } from "./paths";
import { saveTranslations } from "./saved-translations";
import {
  applySentenceTranslations,
  exportSentenceBatches,
  findSentenceCandidates,
  importSentenceBatches,
} from "./sentence-translations";
import { findCandidates, translateLocally } from "./translate";
import { exportBatches, importBatches } from "./translate-files";
import { findJapaneseCandidates, JAPANESE_TARGET } from "./translate-japanese";

// pnpm translate --model <name> [--base-url URL] [--scope common|all] [--limit N] [--redo] [--dry-run]
// pnpm translate --export <dir> [--scope …] [--limit N] [--redo]   (batches for a file-based translator)
// pnpm translate --import <dir> --model <name>                      (validate and save its output)
// --base-url: any OpenAI-compatible server; MTPLX http://127.0.0.1:8000/v1 (default),
// Ollama http://localhost:11434/v1, LM Studio http://localhost:1234/v1.
const { values } = parseArgs({
  options: {
    model: { type: "string" },
    "base-url": { type: "string", default: "http://127.0.0.1:8000/v1" },
    scope: { type: "string", default: "common" },
    limit: { type: "string" },
    "dry-run": { type: "boolean", default: false },
    redo: { type: "boolean", default: false },
    export: { type: "string" },
    import: { type: "string" },
    kanji: { type: "boolean", default: false },
    sentences: { type: "boolean", default: false },
    japanese: { type: "boolean", default: false },
    save: { type: "boolean", default: false },
  },
});
const scope = values.scope === "all" ? "all" : "common";
const limit = values.limit ? Number(values.limit) : undefined;

const db = createDb();

// pnpm translate --save: write all machine translations to data/translations (versioned).
if (values.save) {
  const saved = await saveTranslations(db, TRANSLATIONS_DIR);
  console.log(
    `${saved.entries} entry, ${saved.kanji} kanji and ${saved.sentences} sentence translations saved to ${TRANSLATIONS_DIR}`,
  );
  await db.$client.end();
  process.exit(0);
}

// Kanji meanings: through files only.
// pnpm translate --kanji --export <dir> [--limit N] | --kanji --import <dir> --model <name>
// Example sentences: through files only.
// pnpm translate --sentences --export <dir> [--limit N] | --sentences --import <dir> --model <name>
if (values.sentences) {
  if (values.import) {
    if (!values.model) throw new Error("--import needs --model (the translator's name)");
    const { saved, rejected, missing } = await importSentenceBatches(
      db,
      values.import,
      values.model,
    );
    console.log(`${saved} saved, ${rejected} rejected, ${missing} without output yet`);
    console.log(`${await applySentenceTranslations(db)} sentence translations applied`);
  } else {
    const candidates = await findSentenceCandidates(db, limit);
    console.log(`${candidates.length} sentences to translate`);
    if (values.export) {
      const batches = await exportSentenceBatches(values.export, candidates);
      console.log(`${batches} batches written to ${values.export}`);
    }
  }
  await db.$client.end();
  process.exit(0);
}

if (values.kanji) {
  if (values.import) {
    if (!values.model) throw new Error("--import needs --model (the translator's name)");
    const { saved, rejected, missing } = await importKanjiBatches(db, values.import, values.model);
    console.log(`${saved} saved, ${rejected} rejected, ${missing} without output yet`);
    console.log(`${await applyKanjiTranslations(db)} kanji translations applied`);
  } else {
    const candidates = await findKanjiCandidates(db, limit);
    console.log(`${candidates.length} kanji to translate`);
    if (values.export) {
      const batches = await exportKanjiBatches(values.export, candidates);
      console.log(`${batches} batches written to ${values.export}`);
    }
  }
  await db.$client.end();
  process.exit(0);
}

// Wiktionary idioms: English from their Japanese definitions (French then follows as usual).
// pnpm translate --japanese --model <name> [--limit N] [--redo] [--dry-run]
if (values.japanese) {
  if (values.import) {
    if (!values.model) throw new Error("--import needs --model (the translator's name)");
    const { saved, rejected, missing } = await importBatches(db, values.import, values.model, "en");
    console.log(`${saved} saved, ${rejected} rejected, ${missing} without output yet`);
    console.log(`${await applyMachineTranslations(db)} machine translations applied`);
    await db.$client.end();
    process.exit(0);
  }
  const candidates = await findJapaneseCandidates(db, { limit, redo: values.redo });
  console.log(`${candidates.length} Wiktionary entries to translate from Japanese`);
  if (values.export) {
    const batches = await exportBatches(values.export, candidates, 100, JAPANESE_TARGET.system);
    console.log(`${batches} batches written to ${values.export}`);
    await db.$client.end();
    process.exit(0);
  }
  if (!values["dry-run"] && candidates.length > 0) {
    if (!values.model) {
      console.error("Pass the model to use with --model (as the server names it, see /v1/models).");
      process.exit(1);
    }
    const { saved, rejected } = await translateLocally(db, candidates, {
      model: values.model,
      baseUrl: values["base-url"],
      target: JAPANESE_TARGET,
    });
    console.log(`${saved} translated, ${rejected} rejected (left for a later run)`);
  }
  console.log(`${await applyMachineTranslations(db)} machine translations applied`);
  await db.$client.end();
  process.exit(0);
}

if (values.import) {
  if (!values.model) throw new Error("--import needs --model (the translator's name)");
  const { saved, rejected, missing } = await importBatches(db, values.import, values.model);
  console.log(`${saved} saved, ${rejected} rejected, ${missing} without output yet`);
  console.log(`${await applyMachineTranslations(db)} machine translations applied`);
  await db.$client.end();
  process.exit(0);
}

const candidates = await findCandidates(db, { scope, limit, redo: values.redo });
console.log(`${candidates.length} entries to translate (${scope} words)`);

if (values.export) {
  const batches = await exportBatches(values.export, candidates);
  console.log(`${batches} batches written to ${values.export}`);
} else if (!values["dry-run"] && candidates.length > 0) {
  if (!values.model) {
    console.error("Pass the model to use with --model (as the server names it, see /v1/models).");
    process.exit(1);
  }
  const { saved, rejected } = await translateLocally(db, candidates, {
    model: values.model,
    baseUrl: values["base-url"],
  });
  console.log(`${saved} translated, ${rejected} rejected (left for a later run)`);
  console.log(`${await applyMachineTranslations(db)} machine translations applied`);
}
await db.$client.end();
