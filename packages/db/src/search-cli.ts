import { createDb, type GlossLang, searchEntries } from "./index";

const args = process.argv.slice(2);
const lang: GlossLang = args.includes("--fr") ? "fr" : "en";
const input = args.filter((a) => a !== "--fr").join(" ");
if (!input) {
  console.error("Usage: pnpm lookup <query> [--fr]");
  process.exit(1);
}

const db = createDb();
const { results } = await searchEntries(db, input, { lang, limit: 10 });
if (results.length === 0) console.log("No results.");
for (const r of results) {
  const head =
    r.kanji.length > 0
      ? `${r.kanji.join("、")} 【${r.readings.join("、")}】`
      : r.readings.join("、");
  const via =
    r.match.kind === "deinflected" ? `  (${r.match.form}: ${r.match.reasons.join(" + ")})` : "";
  console.log(`${head}${via}`);
  r.senses.slice(0, 3).forEach((s, i) => {
    console.log(`  ${i + 1}. ${s.glosses.join("; ")}`);
  });
}
await db.$client.end();
