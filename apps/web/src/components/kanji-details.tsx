import type { ComponentNode, Lang } from "@kakehashi/core";
import { strokePaths } from "@kakehashi/db";
import Link from "next/link";
import { SpeakButton } from "@/components/speak-button";
import { StrokeOrder } from "@/components/stroke-order";
import { StrokeSteps } from "@/components/stroke-steps";
import { Tip } from "@/components/tip";
import { Badge, PaneOrnament, SectionTitle } from "@/components/ui";
import { kanji } from "@/lib/data";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

/** One kanji: meanings, readings, stroke order, components and common words. */
export async function KanjiDetails({
  literal,
  kanjiHref,
}: {
  literal: string;
  kanjiHref: (literal: string) => string;
}) {
  const [k, lang] = await Promise.all([kanji(literal), getLang()]);
  const m = messages(lang);
  if (!k) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
        <span lang="ja" className="font-serif-jp text-3xl text-ink">
          {literal}
        </span>
        <br />
        {m.kanjiPanel.notInDictionary}
      </p>
    );
  }

  const meanings = k.meanings[lang].length > 0 ? k.meanings[lang] : k.meanings.en;
  const strokes = strokePaths(k.strokeSvg);

  return (
    <article className="space-y-12">
      <header className="relative isolate grid items-start gap-8 xl:grid-cols-[minmax(0,20rem)_1fr]">
        <PaneOrnament />
        {strokes.length > 0 ? (
          <StrokeOrder strokes={strokes} label={literal} lang={lang} />
        ) : (
          <div
            lang="ja"
            className="flex aspect-square items-center justify-center rounded-2xl bg-surface font-serif-jp text-[9rem] shadow-(--shadow-card)"
          >
            {literal}
          </div>
        )}
        <div>
          <h1 className="text-3xl font-semibold leading-tight">
            <span lang="ja" className="sr-only">
              {literal}
            </span>
            {meanings.join(", ")}
          </h1>
          {lang === "fr" && k.meanings.fr.length === 0 && (
            <p className="mt-1 text-xs text-muted">{m.kanjiPanel.noFrenchMeanings}</p>
          )}
          <dl className="mt-6 space-y-3">
            <Readings
              label={m.kanjiPanel.onYomi}
              hint={m.kanjiPanel.onYomiHint}
              readings={k.onReadings}
              lang={lang}
            />
            <Readings
              label={m.kanjiPanel.kunYomi}
              hint={m.kanjiPanel.kunYomiHint}
              readings={k.kunReadings}
              lang={lang}
            />
            <Readings
              label={m.kanjiPanel.nanori}
              hint={m.kanjiPanel.nanoriHint}
              readings={k.nanori}
              lang={lang}
            />
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>{m.kanjiPanel.strokes(k.strokeCount)}</Badge>
            {k.grade && <Badge>{m.kanjiPanel.grade(k.grade)}</Badge>}
            {k.jlpt && (
              <Tip tip={m.kanjiPanel.oldJlptTitle}>
                <Badge>{m.kanjiPanel.oldJlpt(k.jlpt)}</Badge>
              </Tip>
            )}
            {k.frequency && (
              <Tip tip={m.kanjiPanel.frequencyTitle}>
                <Badge>{m.kanjiPanel.frequency(k.frequency)}</Badge>
              </Tip>
            )}
          </div>
        </div>
      </header>

      {strokes.length > 1 && (
        <section>
          <SectionTitle ja="順">{m.stroke.byStep}</SectionTitle>
          <StrokeSteps strokes={strokes} label={literal} lang={lang} />
        </section>
      )}

      {k.componentTree && k.componentTree.children.length > 0 && (
        <section>
          <SectionTitle ja="部品">{m.kanjiPanel.components}</SectionTitle>
          <ComponentTree
            node={k.componentTree}
            linked={new Set(k.linkedComponents)}
            kanjiHref={kanjiHref}
            lang={lang}
          />
        </section>
      )}

      {k.words.length > 0 && (
        <section>
          <SectionTitle ja="熟語">{m.kanjiPanel.commonWords}</SectionTitle>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-4">
            {k.words.map((w) => (
              <li key={w.id}>
                <Link
                  href={`/search?q=${encodeURIComponent(w.text)}&id=${w.id}`}
                  className="block h-full rounded-xl bg-surface px-3 py-2 shadow-(--shadow-card) transition hover:-translate-y-px hover:shadow-(--shadow-lift)"
                >
                  <span className="flex items-baseline gap-2">
                    <span lang="ja" className="shrink-0 whitespace-nowrap text-lg font-medium">
                      {w.text}
                    </span>
                    <span lang="ja" className="truncate text-sm text-muted">
                      {w.reading}
                    </span>
                  </span>
                  <span className="block truncate text-sm text-muted">
                    {w.gloss[lang] ?? w.gloss.en}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Readings({
  label,
  hint,
  readings,
  lang,
}: {
  label: string;
  hint: string;
  readings: string[];
  lang: Lang;
}) {
  if (readings.length === 0) return null;
  return (
    <div className="flex gap-4">
      <dt className="w-24 shrink-0 pt-1 text-sm text-muted">
        {label}
        <span className="block text-xs text-muted">{hint}</span>
      </dt>
      <dd lang="ja" className="flex flex-wrap gap-x-4 gap-y-1 text-xl">
        {readings.map((r) => (
          // Okurigana are written after a dot in KANJIDIC (た.べる).
          <span key={r}>
            <SpeakButton text={r.replace(/[.-]/g, "")} lang={lang}>
              <span>
                {r.split(".")[0]}
                {r.includes(".") && <span className="text-muted">{r.split(".")[1]}</span>}
              </span>
            </SpeakButton>
          </span>
        ))}
      </dd>
    </div>
  );
}

/** Nested components; those with their own kanji details are links. */
function ComponentTree({
  node,
  linked,
  kanjiHref,
  lang,
}: {
  node: ComponentNode;
  linked: Set<string>;
  kanjiHref: (literal: string) => string;
  lang: Lang;
}) {
  return (
    <ul className="flex flex-wrap gap-3">
      {node.children.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the same component can appear twice
        <li key={i} className="rounded-2xl bg-surface p-3 shadow-(--shadow-card)">
          <ComponentLabel node={c} linked={linked} kanjiHref={kanjiHref} lang={lang} />
          {c.children.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <ComponentTree node={c} linked={linked} kanjiHref={kanjiHref} lang={lang} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ComponentLabel({
  node,
  linked,
  kanjiHref,
  lang,
}: {
  node: ComponentNode;
  linked: Set<string>;
  kanjiHref: (literal: string) => string;
  lang: Lang;
}) {
  const target = linked.has(node.element)
    ? node.element
    : node.original && linked.has(node.original)
      ? node.original
      : null;
  const char = (
    <span lang="ja" className="font-serif-jp text-4xl leading-none">
      {node.element}
    </span>
  );
  return (
    <div className="flex items-end gap-3">
      {target ? (
        <Link href={kanjiHref(target)} className="hover:text-accent">
          {char}
        </Link>
      ) : (
        char
      )}
      <span className="text-xs text-muted">
        {node.position && (
          <span className="block">{messages(lang).positions[node.position] ?? node.position}</span>
        )}
        {node.original && (
          <span lang="ja" className="block">
            {messages(lang).kanjiPanel.from(node.original)}
          </span>
        )}
      </span>
    </div>
  );
}
