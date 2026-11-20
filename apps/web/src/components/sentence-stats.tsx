import type { Lang } from "@kakehashi/core";
import { sentenceStats } from "@kakehashi/db";
import { db } from "@/lib/db";
import { messages } from "@/lib/i18n";

/** Counts of the example sentences (Tatoeba, machine French), for the admin page. */
export async function SentenceStats({ lang }: { lang: Lang }) {
  const stats = await sentenceStats(db);
  const m = messages(lang).admin.sentences;
  const format = (value: number) => value.toLocaleString(lang === "fr" ? "fr-FR" : "en-US");
  const cells: [string, number][] = [
    [m.total, stats.total],
    [m.withEnglish, stats.withEnglish],
    [m.frenchTatoeba, stats.frenchFromTatoeba],
    [m.frenchMachine, stats.frenchMachine],
    [m.frenchMissing, stats.frenchMissing],
    [m.linked, stats.linkedToEntries],
    [m.verified, stats.verifiedLinks],
    [m.entries, stats.entriesWithSentences],
  ];
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{m.title}</h2>
        <p className="mt-1 text-muted">{m.intro}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cells.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{format(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
