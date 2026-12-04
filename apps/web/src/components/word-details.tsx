import {
  type ConjugatedForm,
  conjugationTable,
  type FuriganaSegment,
  frequencyLevel,
  furiganaSegments,
} from "@kakehashi/core";
import type { EntryDetails, GlossLang, Sense } from "@kakehashi/db";
import Link from "next/link";
import { CommonsAudio } from "@/components/commons-link";
import { ReportError } from "@/components/report-error";
import { SaveToLists } from "@/components/save-to-lists";
import { SpeakButton } from "@/components/speak-button";
import { StrokeOrder } from "@/components/stroke-order";
import { Tip } from "@/components/tip";
import { Badge, Highlight, PaneOrnament, SectionTitle } from "@/components/ui";
import { messages } from "@/lib/i18n";
import { isCommon, modelLabel, tagLabel } from "@/lib/labels";

/** Everything about a word: headword, meanings, kanji (with stroke order) and examples. */
export function WordDetails({
  entry: e,
  lang,
  kanjiHref,
}: {
  entry: EntryDetails;
  lang: GlossLang;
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
    e.kanji[0]?.text,
  );

  return (
    <article className="space-y-10">
      <Headword entry={e} lang={lang} />

      <div className="grid gap-10 xl:grid-cols-2 xl:items-start xl:gap-x-12">
        <section>
          <SectionTitle
            ja="意味"
            aside={
              fellBack
                ? m.word.noFrenchShowingEnglish
                : machineModel && (
                    <Tip tip={m.search.machineFrom(modelLabel(machineModel))}>
                      <Badge>
                        {m.word.machineTranslation} · {modelLabel(machineModel)}
                      </Badge>
                    </Tip>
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

        {e.kanjiInfo.length > 0 && (
          <section>
            <SectionTitle ja="漢字">{m.word.kanji}</SectionTitle>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
              {e.kanjiInfo.map((k) => (
                <li key={k.literal}>
                  <div className="flex gap-4 rounded-2xl bg-surface p-3 shadow-(--shadow-card)">
                    <div className="w-24 shrink-0">
                      {k.strokes.length > 0 ? (
                        <StrokeOrder strokes={k.strokes} label={k.literal} compact lang={lang} />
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
                      <p className="font-medium">
                        {k.meanings.slice(0, 4).join(", ")}
                        {k.meaningsModel && (
                          <span className="ml-1.5 align-middle">
                            <Tip tip={m.search.machineFrom(k.meaningsModel)}>
                              <Badge>{m.kanjiPanel.auto}</Badge>
                            </Tip>
                          </span>
                        )}
                      </p>
                      <p lang="ja" className="mt-1">
                        <KanjiReadings readings={[...k.onReadings, ...k.kunReadings].slice(0, 5)} />
                      </p>
                      <Link
                        href={kanjiHref(k.literal)}
                        className="relative mt-2 inline-block text-accent after:absolute after:-inset-3 hover:underline"
                      >
                        <span lang="ja">{k.literal}</span> {m.word.details}
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {e.sentences.length > 0 && (
        <section>
          <SectionTitle ja="例文" aside="Tatoeba">
            {m.word.examples}
          </SectionTitle>
          <ul className="space-y-5">
            {e.sentences.map((s) => {
              const translation = (lang === "fr" ? s.fr : s.en) ?? s.en;
              return (
                <li
                  key={s.id}
                  className="border-l-2 border-accent/25 pl-4 transition-colors hover:border-accent"
                >
                  <p lang="ja" className="font-example-jp text-lg leading-relaxed">
                    <SpeakButton text={s.ja} lang={lang}>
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
                        <span className="ml-2 align-middle">
                          <Tip tip={m.word.sentenceMachine(modelLabel(s.frModel))}>
                            <Badge>{m.kanjiPanel.auto}</Badge>
                          </Tip>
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
          <SectionTitle ja="表現">{m.word.expressions}</SectionTitle>
          <ul className="grid gap-3 md:grid-cols-2">
            {e.expressions.map((x) => (
              <li key={x.id}>
                <Link
                  href={`/search?q=${encodeURIComponent(x.kanji ?? x.reading)}&id=${x.id}`}
                  className="block rounded-2xl bg-surface p-3 shadow-(--shadow-card) transition hover:-translate-y-px hover:shadow-(--shadow-lift)"
                >
                  <span lang="ja" className="font-word-jp text-lg">
                    {x.kanji ?? x.reading}
                  </span>
                  {x.kanji && (
                    <span lang="ja" className="ml-2 text-sm text-muted">
                      {x.reading}
                    </span>
                  )}
                  {x.gloss && <p className="mt-1 text-sm text-muted">{x.gloss}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {table && (
        <section>
          <SectionTitle ja="活用">{m.word.conjugation}</SectionTitle>
          <ConjugationTable forms={table} lang={lang} />
        </section>
      )}
    </article>
  );
}

/** The reading that applies to the main written form (the first one, when all do). */
function mainReading(e: EntryDetails) {
  const main = e.kanji[0]?.text;
  return e.readings.find((r) => r.restrictTo.length === 0 || (main && r.restrictTo.includes(main)));
}

function Headword({ entry: e, lang }: { entry: EntryDetails; lang: GlossLang }) {
  const m = messages(lang);
  const main = e.kanji[0]?.text;
  const reading = mainReading(e);
  // Search-only forms (JMdict "sK") find the word but are not shown.
  const otherForms = e.kanji.slice(1).filter((k) => !k.info.includes("sK"));
  const otherReadings = e.readings.filter((r) => r !== reading);
  // The reading of each kanji group: JmdictFurigana's split when the word has one, else our own.
  const segments =
    main && reading
      ? (e.furigana ??
        furiganaSegments(main, reading.text, (c) => {
          const k = e.kanjiInfo.find((x) => x.literal === c);
          return k ? [...k.onReadings, ...k.kunReadings] : [];
        }) ?? [{ text: main, reading: reading.text }])
      : null;

  // The watermark: the first kanji of the word, else its first kana.
  const watermark = [...(main ?? reading?.text ?? "")].find((c) => /\p{Script=Han}/u.test(c));

  return (
    <header className="relative isolate">
      <PaneOrnament char={watermark ?? [...(main ?? reading?.text ?? "")][0]} font="font-word-jp" />
      <h1 lang="ja" className="pt-2 font-word-jp text-6xl font-bold leading-tight">
        {segments ? <Ruby segments={segments} /> : main || reading?.text}
      </h1>
      <span
        aria-hidden
        className="mt-3 block h-1 w-16 rounded-full bg-gradient-to-r from-accent via-accent-2 to-accent-3"
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {reading && <span className="text-muted italic">{reading.romaji}</span>}
        {reading && <SpeakButton text={reading.text} lang={lang} />}
        {main && <CommonsAudio words={[main, reading?.text ?? ""]} lang={lang} />}
        {isCommon(e.rank) && <Badge tone="accent">{m.search.common}</Badge>}
        {e.jlpt && (
          <Tip tip={m.word.jlptSource}>
            <Badge>JLPT N{e.jlpt}</Badge>
          </Tip>
        )}
        {e.frequencies.length > 0 && <FrequencyMeter frequencies={e.frequencies} lang={lang} />}
        <div className="ml-auto">
          <SaveToLists entryId={e.id} lang={lang} />
        </div>
      </div>
      <ReportError entryId={e.id} lang={lang} />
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

/** The common inflections of a verb: a compact grid of label and form, with its kana reading. */
function ConjugationTable({ forms, lang }: { forms: ConjugatedForm[]; lang: GlossLang }) {
  const labels = messages(lang).conjugation;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      {forms.map((f) => (
        <div key={f.label}>
          <dt className="text-xs text-muted">
            {labels[f.label as keyof typeof labels] ?? f.label}
          </dt>
          <dd lang="ja" className="font-word-jp text-base">
            {f.written ?? f.form}
            {f.written && <span className="block font-sans text-xs text-muted">{f.form}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Readings of a kanji. KANJIDIC writes okurigana after a dot (た.べる): shown lighter, no dot. */
function KanjiReadings({ readings }: { readings: string[] }) {
  return readings.map((r, i) => {
    const [stem, okurigana] = r.split(".");
    return (
      <span key={r}>
        {i > 0 && <span className="text-muted">、</span>}
        {stem}
        {okurigana && <span className="text-muted">{okurigana}</span>}
      </span>
    );
  });
}

/**
 * How common the word is: five bars for its best rank in any frequency list. Its rank in each
 * list is in the tip (shown on hover, focus or tap, and read by screen readers).
 */
function FrequencyMeter({
  frequencies,
  lang,
}: {
  frequencies: { source: string; rank: number }[];
  lang: GlossLang;
}) {
  const m = messages(lang);
  const level = frequencyLevel(Math.min(...frequencies.map((f) => f.rank)));
  const ranks = frequencies.map((f) => m.word.frequency(f.source, f.rank)).join(" · ");
  return (
    <Tip tip={`${ranks}\n${m.word.frequencyHint}`}>
      <span className="inline-flex items-center gap-1.5 text-xs text-muted">
        <span aria-hidden className="flex items-end gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`w-1 rounded-sm ${n <= level ? "bg-accent" : "bg-line"}`}
              style={{ height: `${4 + n * 2}px` }}
            />
          ))}
        </span>
        {m.word.frequencyLevels[level - 1]}
      </span>
    </Tip>
  );
}

/** Senses grouped under their part of speech, which is shown only when it changes. */
function Senses({ senses, lang }: { senses: Sense[]; lang: GlossLang }) {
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
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent tabular-nums">
                {i + 1}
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
      // The reading sits above the kanji (positioned, so the group keeps the kanji's baseline and
      // lines up with the rest of the word); the top margin leaves it room like <rt>.
      return (
        // biome-ignore lint/suspicious/noArrayIndexKey: segments have no id
        <span key={i} className="relative mt-[0.45em] inline-block">
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-full flex justify-between text-[0.42em] leading-none text-muted"
          >
            {[...s.reading].map((c, j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: characters have no id
              <span key={j}>{c}</span>
            ))}
          </span>
          {s.text}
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
