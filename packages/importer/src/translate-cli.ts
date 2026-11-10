import { parseArgs } from "node:util";
import { createDb } from "@kakehashi/db";
import { applyMachineTranslations } from "./machine-translations";
import { findCandidates, translateLocally } from "./translate";

// pnpm translate --model <name> [--base-url URL] [--scope common|all] [--limit N] [--dry-run]
// --base-url: any OpenAI-compatible server; MTPLX http://127.0.0.1:8000/v1 (default),
// Ollama http://localhost:11434/v1, LM Studio http://localhost:1234/v1.
const { values } = parseArgs({
  options: {
    model: { type: "string" },
    "base-url": { type: "string", default: "http://127.0.0.1:8000/v1" },
    scope: { type: "string", default: "common" },
    limit: { type: "string" },
    "dry-run": { type: "boolean", default: false },
  },
});
const scope = values.scope === "all" ? "all" : "common";
const limit = values.limit ? Number(values.limit) : undefined;

const db = createDb();
const candidates = await findCandidates(db, { scope, limit });
console.log(`${candidates.length} entries to translate (${scope} words)`);

if (!values["dry-run"] && candidates.length > 0) {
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
