import {
  type ConjugatedForm,
  conjugationTable,
  type FuriganaSegment,
  furiganaSegments,
  type Lang,
  type StaticEntry,
  type StaticKanji,
  type StaticSense,
} from "@kakehashi/core";
import Link from "next/link";
import { CommonsAudio } from "@/components/commons-link";
import { SpeakButton } from "@/components/speak-button";
import { StrokeOrder } from "@/components/stroke-order";
import { Badge, Highlight, SectionTitle } from "@/components/ui";
import { messages } from "@/lib/i18n";
import { isCommon, modelLabel, tagLabel } from "@/lib/labels";

/** Everything about a word: headword, meanings, kanji (with stroke order) and examples. */
export function WordDetails({
  entry: e,
  lang,
  kanji,
  kanjiHref,
}: {
  entry: StaticEntry;
  lang: Lang;
  kanji: Map<string, StaticKanji>;
  /** Link to a kanji's details. */
  kanjiHref: (literal: string) => string;
}) {
  const m = messages(lang);
  const senses = e.senses[lang].length > 0 ? e.senses[lang] : e.senses.en;
  const fellBack = lang === "fr" && e.senses.fr.length === 0;
  const machineModel = fellBack ? null : (senses.find((s) => s.machineModel)?.machineModel ?? null);
  const forms = [...e.kanji.map((k) => k.text), ...e.readings.map((r) => r.text)];
  const table = conjugationTable(
    mainReading(e)?.text ?? "",
    senses.flatMap((s) => s.partsOfSpeech),
  );
  const literals = [...new Set(e.kanji.flatMap((k) => [...k.text]))];
  const kanjiInfo = literals.flatMap((literal) => {
    const k = kanji.get(literal);
    return k ? [k] : [];
  });

  return (
    <article className="space-y-10">
      <Headword entry={e} lang={lang} />

      <div className="grid gap-10 xl:grid-cols-2 xl:items-start xl:gap-x-12">
        <section>
          <SectionTitle
            aside={
              fellBack
                ? m.word.noFrenchShowingEnglish
                : machineModel && (
                    <Badge title={m.search.machineFrom(modelLabel(machineModel))}>
                      {m.word.machineTranslation} · {modelLabel(machineModel)}
                    </Badge>
                  )
            }
          >
            {m.word.meanings}
          </SectionTitle>
          <Senses senses={senses} lang={lang} />
          {lang === "fr" && e.senses.fr.length > 0 && (
            <details className="mt-6 text-sm">
              <summary className="cursor-pointer text-muted hover:text-ink">
                {m.word.englishMeanings}
              </summary>
              <div className="mt-4">
                <Senses senses={e.senses.en} lang={lang} />
              </div>
            </details>
          )}
        </section>

        {kanjiInfo.length > 0 && (
          <section>
            <SectionTitle>{m.word.kanji}</SectionTitle>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
              {kanjiInfo.map((k) => {
                const meanings = k.meanings[lang].length > 0 ? k.meanings[lang] : k.meanings.en;
                return (
                  <li key={k.literal}>
                    <div className="flex gap-4 rounded-2xl border border-line bg-paper/50 p-3">
                      <div className="w-24 shrink-0">
                        {k.strokes.length > 0 ? (
                          <StrokeOrder strokes={k.strokes} label={k.literal} compact />
                        ) : (
                          <div
                            lang="ja"
                            className="flex aspect-square items-center justify-center rounded-2xl border border-line bg-surface font-serif-jp text-5xl"
                          >
                            {k.literal}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 text-sm">
                        <p className="font-medium">{meanings.slice(0, 4).join(", ")}</p>
                        <p lang="ja" className="mt-1 text-muted">
                          {[...k.onReadings, ...k.kunReadings].slice(0, 5).join("、")}
                        </p>
                        <Link
                          href={kanjiHref(k.literal)}
                          className="mt-2 inline-block text-accent hover:underline"
                        >
                          <span lang="ja">{k.literal}</span> {m.word.details}
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {e.sentences.length > 0 && (
        <section>
          <SectionTitle aside="Tatoeba">{m.word.examples}</SectionTitle>
          <ul className="space-y-5">
            {e.sentences.map((s) => {
              const translation = (lang === "fr" ? s.fr : s.en) ?? s.en;
              return (
                <li key={s.id} className="border-l-2 border-line pl-4">
                  <p lang="ja" className="text-lg leading-relaxed">
                    <SpeakButton text={s.ja}>
                      <span className="text-left">
                        <Highlight text={s.ja} forms={forms} />
                      </span>
                    </SpeakButton>
                  </p>
                  {translation && (
                    <p className="mt-1 text-muted">
                      {translation}
                      {lang === "fr" && !s.fr && <span className="ml-2 text-xs">(EN)</span>}
                      {lang === "fr" && s.fr && s.frModel && (
                        <span className="ml-2 text-xs" title={`Machine-translated by ${s.frModel}`}>
                          (auto)
                        </span>
                      )}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {e.expressions.length > 0 && (
        <section>
          <SectionTitle>{m.word.expressions}</SectionTitle>
          <ul className="grid gap-3 md:grid-cols-2">
            {e.expressions.map((x) => {
              const gloss = x.gloss[lang] ?? x.gloss.en;
              return (
                <li key={x.id}>
                  <Link
                    href={`/search?q=${encodeURIComponent(x.kanji ?? x.reading)}&id=${x.id}`}
                    className="block rounded-2xl border border-line bg-paper/50 p-3 hover:border-accent"
                  >
                    <span lang="ja" className="font-serif-jp text-lg">
                      {x.kanji ?? x.reading}
                    </span>
                    {x.kanji && (
                      <span lang="ja" className="ml-2 text-sm text-muted">
                        {x.reading}
                      </span>
                    )}
                    {gloss && <p className="mt-1 text-sm text-muted">{gloss}</p>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {table && (
        <section>
          <SectionTitle>{m.word.conjugation}</SectionTitle>
          <ConjugationTable forms={table} lang={lang} />
        </section>
      )}
    </article>
  );
}

/** The reading that applies to the main written form (the first one, when all do). */
function mainReading(e: StaticEntry) {
  const main = e.kanji[0]?.text;
  return e.readings.find((r) => r.restrictTo.length === 0 || (main && r.restrictTo.includes(main)));
}

function Headword({ entry: e, lang }: { entry: StaticEntry; lang: Lang }) {
  const m = messages(lang);
  const senses = e.senses[lang].length > 0 ? e.senses[lang] : e.senses.en;
  const partsOfSpeech = [...new Set(senses.flatMap((s) => s.partsOfSpeech))];
  const main = e.kanji[0]?.text;
  const reading = mainReading(e);
  // The reading of each kanji group: JmdictFurigana's split when the word has one, else our own.
  const segments =
    main && reading
      ? (e.furigana ??
        furiganaSegments(
          main,
          reading.text,
          (c) => e.kanjiReadings.find(([literal]) => literal === c)?.[1] ?? [],
        ) ?? [{ text: main, reading: reading.text }])
      : null;
  const otherForms = e.kanji.slice(1);
  const otherReadings = e.readings.filter((r) => r !== reading);

  return (
    <header>
      <h1 lang="ja" className="font-serif-jp text-5xl font-bold leading-tight">
        {segments ? <Ruby segments={segments} /> : main || reading?.text}
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {reading && <span className="text-muted italic">{reading.romaji}</span>}
        {reading && <SpeakButton text={reading.text} />}
        {main && <CommonsAudio words={[main, reading?.text ?? ""]} />}
        {isCommon(e.rank) && <Badge tone="accent">{m.search.common}</Badge>}
        {partsOfSpeech.map((t) => (
          <Badge key={t} title={m.word.partsOfSpeech}>
            {tagLabel(t, lang)}
          </Badge>
        ))}
        {e.frequencies.length > 0 && (
          <span title={m.word.frequencyHint} className="text-xs text-muted tabular-nums">
            {e.frequencies.map((f) => m.word.frequency(f.source, f.rank)).join("  ·  ")}
          </span>
        )}
      </div>
      {(otherForms.length > 0 || otherReadings.length > 0) && (
        <dl className="mt-4 space-y-1 text-sm">
          {otherForms.length > 0 && (
            <div className="flex gap-2">
              <dt className="text-muted">{m.word.alsoWritten}</dt>
              <dd lang="ja">
                {otherForms.map((k) => (
                  <span key={k.text} className="mr-3">
                    {k.text}
                    {k.info.length > 0 && (
                      <span className="ml-1 text-xs text-muted">
                        ({k.info.map((t) => tagLabel(t, lang)).join(", ")})
                      </span>
                    )}
                  </span>
                ))}
              </dd>
            </div>
          )}
          {otherReadings.length > 0 && (
            <div className="flex gap-2">
              <dt className="text-muted">{m.word.alsoRead}</dt>
              <dd lang="ja">{otherReadings.map((r) => r.text).join("、")}</dd>
            </div>
          )}
        </dl>
      )}
    </header>
  );
}

/** The common inflections of a verb: a compact grid of label and kana form. */
function ConjugationTable({ forms, lang }: { forms: ConjugatedForm[]; lang: Lang }) {
  const labels = messages(lang).conjugation;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      {forms.map((f) => (
        <div key={f.label}>
          <dt className="text-xs text-muted">
            {labels[f.label as keyof typeof labels] ?? f.label}
          </dt>
          <dd lang="ja" className="font-serif-jp text-base">
            {f.form}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Senses grouped under their part of speech, which is shown only when it changes. */
function Senses({ senses, lang }: { senses: StaticSense[]; lang: Lang }) {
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
                {s.partsOfSpeech.map((t) => tagLabel(t, lang)).join(" · ")}
              </p>
            )}
            <div className="flex gap-3">
              <span className="w-5 shrink-0 pt-0.5 text-right text-sm text-muted tabular-nums">
                {i + 1}.
              </span>
              <div>
                <p className="text-lg leading-snug">
                  {s.glosses.length > 0 ? s.glosses.join("; ") : s.info}
                </p>
                {(tags.length > 0 || (s.info && s.glosses.length > 0)) && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    {tags.map((t) => (
                      <Badge key={t}>{tagLabel(t, lang)}</Badge>
                    ))}
                    {s.info && s.glosses.length > 0 && <span className="italic">{s.info}</span>}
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

/** A written word with the reading above each kanji group only (see furiganaSegments). */
function Ruby({ segments }: { segments: FuriganaSegment[] }) {
  return segments.map((s, i) => {
    if (!s.reading) {
      // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
      return <span key={i}>{s.text}</span>;
    }
    // A group of several kanji that could not be split: its reading is spread over the whole word.
    if ([...s.text].length > 1) {
      return (
        // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
        <span key={i} className="inline-flex flex-col">
          <span aria-hidden className="flex justify-between text-[0.42em] leading-none text-muted">
            {[...s.reading].map((c, j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: characters have no id
              <span key={j}>{c}</span>
            ))}
          </span>
          <span>{s.text}</span>
        </span>
      );
    }
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
      <ruby key={i}>
        {s.text}
        <rt>{s.reading}</rt>
      </ruby>
    );
  });
}
