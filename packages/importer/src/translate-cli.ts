import { parseArgs } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { createDb } from "@kakehashi/db";
import { applyMachineTranslations } from "./machine-translations";
import { estimateCost, findCandidates, translateInBatch, translateNow } from "./translate";

// pnpm translate [--scope common|all] [--limit N] [--now] [--dry-run] [--batch <id>]
const { values } = parseArgs({
  options: {
    scope: { type: "string", default: "common" },
    limit: { type: "string" },
    now: { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    batch: { type: "string" },
  },
});
const scope = values.scope === "all" ? "all" : "common";
const limit = values.limit ? Number(values.limit) : undefined;
const batch = !values.now;

const db = createDb();
const candidates = await findCandidates(db, { scope, limit });
const cost = estimateCost(candidates, batch);
console.log(
  `${candidates.length} entries to translate (${scope} words), estimated cost ≈ $${cost.toFixed(2)}${batch ? " with the Batch API" : ""}`,
);

if (!values["dry-run"] && candidates.length > 0) {
  const client = new Anthropic();
  const { saved, rejected } = batch
    ? await translateInBatch(client, db, candidates, { batchId: values.batch })
    : await translateNow(client, db, candidates);
  console.log(`${saved} translated, ${rejected} rejected (left for a later run)`);
  console.log(`${await applyMachineTranslations(db)} machine translations applied`);
}
await db.$client.end();
