import type { EntryDetails, Sense } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge, Highlight, SectionTitle } from "@/components/ui";
import { entry } from "@/lib/data";
import { isCommon, tagLabel } from "@/lib/labels";
import { getLang } from "@/lib/lang";

const parseId = (id: string) => (/^\d+$/.test(id) ? Number(id) : null);

export async function generateMetadata({ params }: PageProps<"/word/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const e = id === null ? null : await entry(id, "en");
  if (!e) return { title: "Word not found" };
  const head = e.kanji[0]?.text ?? e.readings[0]?.text ?? "";
  return {
    title: head,
    description: e.senses.en
      .slice(0, 3)
      .flatMap((s) => s.glosses)
      .join("; "),
  };
}

export default function WordPage({ params }: PageProps<"/word/[id]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface" />}>
      <Word params={params} />
    </Suspense>
  );
}

async function Word({ params }: Pick<PageProps<"/word/[id]">, "params">) {
  const id = parseId((await params).id);
  const lang = await getLang();
  const e = id === null ? null : await entry(id, lang);
  if (!e) notFound();

  const senses = e.senses[lang].length > 0 ? e.senses[lang] : e.senses.en;
  const fellBack = lang === "fr" && e.senses.fr.length === 0;
  const forms = [...e.kanji.map((k) => k.text), ...e.readings.map((r) => r.text)];

  return (
    <article className="space-y-12">
      <Headword entry={e} />

      <section>
        <SectionTitle aside={fellBack ? "No French translation yet — showing English" : undefined}>
          Meanings
        </SectionTitle>
        <Senses senses={senses} />
        {lang === "fr" && e.senses.fr.length > 0 && (
          <details className="mt-6 text-sm">
            <summary className="cursor-pointer text-muted hover:text-ink">English meanings</summary>
            <div className="mt-4">
              <Senses senses={e.senses.en} />
            </div>
          </details>
        )}
      </section>

      {e.kanjiInfo.length > 0 && (
        <section>
          <SectionTitle>Kanji</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2">
            {e.kanjiInfo.map((k) => (
              <li key={k.literal}>
                <Link
                  href={`/kanji/${encodeURIComponent(k.literal)}`}
                  className="group flex gap-4 rounded-2xl border border-line bg-surface p-4 transition hover:border-accent/40"
                >
                  <span
                    lang="ja"
                    className="font-serif-jp text-5xl leading-none group-hover:text-accent"
                  >
                    {k.literal}
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium">{k.meanings.slice(0, 4).join(", ")}</span>
                    <span lang="ja" className="mt-1 block text-muted">
                      {[...k.onReadings, ...k.kunReadings].slice(0, 5).join("、")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {e.sentences.length > 0 && (
        <section>
          <SectionTitle aside="Tatoeba">Examples</SectionTitle>
          <ul className="space-y-5">
            {e.sentences.map((s) => {
              const translation = (lang === "fr" ? s.fr : s.en) ?? s.en;
              return (
                <li key={s.id} className="border-l-2 border-line pl-4">
                  <p lang="ja" className="text-lg leading-relaxed">
                    <Highlight text={s.ja} forms={forms} />
                  </p>
                  {translation && (
                    <p className="mt-1 text-muted">
                      {translation}
                      {lang === "fr" && !s.fr && <span className="ml-2 text-xs">(EN)</span>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </article>
  );
}

function Headword({ entry: e }: { entry: EntryDetails }) {
  const main = e.kanji[0]?.text;
  const reading = e.readings.find(
    (r) => r.restrictTo.length === 0 || (main && r.restrictTo.includes(main)),
  );
  const otherForms = e.kanji.slice(1);
  const otherReadings = e.readings.filter((r) => r !== reading);

  return (
    <header>
      <h1 lang="ja" className="font-serif-jp text-6xl font-bold leading-tight sm:text-7xl">
        {main ? (
          <ruby>
            {main}
            <rt>{reading?.text}</rt>
          </ruby>
        ) : (
          reading?.text
        )}
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {reading && <span className="text-muted italic">{reading.romaji}</span>}
        {isCommon(e.rank) && <Badge tone="accent">common word</Badge>}
      </div>
      {(otherForms.length > 0 || otherReadings.length > 0) && (
        <dl className="mt-4 space-y-1 text-sm">
          {otherForms.length > 0 && (
            <div className="flex gap-2">
              <dt className="text-muted">Also written</dt>
              <dd lang="ja">
                {otherForms.map((k) => (
                  <span key={k.text} className="mr-3">
                    {k.text}
                    {k.info.length > 0 && (
                      <span className="ml-1 text-xs text-muted">
                        ({k.info.map(tagLabel).join(", ")})
                      </span>
                    )}
                  </span>
                ))}
              </dd>
            </div>
          )}
          {otherReadings.length > 0 && (
            <div className="flex gap-2">
              <dt className="text-muted">Also read</dt>
              <dd lang="ja">{otherReadings.map((r) => r.text).join("、")}</dd>
            </div>
          )}
        </dl>
      )}
    </header>
  );
}

/** Senses grouped under their part of speech, which is shown only when it changes. */
function Senses({ senses }: { senses: Sense[] }) {
  return (
    <ol className="space-y-4">
      {senses.map((s, i) => {
        const pos = s.partsOfSpeech.join(",");
        const showPos = pos && pos !== senses[i - 1]?.partsOfSpeech.join(",");
        const tags = [...s.misc, ...s.fields];
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: senses have no id
          <li key={i}>
            {showPos && (
              <p className="mb-2 text-xs font-semibold text-accent">
                {s.partsOfSpeech.map(tagLabel).join(" · ")}
              </p>
            )}
            <div className="flex gap-3">
              <span className="w-5 shrink-0 pt-0.5 text-right text-sm text-muted tabular-nums">
                {i + 1}.
              </span>
              <div>
                <p className="text-lg leading-snug">{s.glosses.join("; ")}</p>
                {(tags.length > 0 || s.info) && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    {tags.map((t) => (
                      <Badge key={t}>{tagLabel(t)}</Badge>
                    ))}
                    {s.info && <span className="italic">{s.info}</span>}
                  </p>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
