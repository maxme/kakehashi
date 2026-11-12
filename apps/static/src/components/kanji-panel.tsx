"use client";

import { findSimilarKanji, type StaticKanji, sampleGlyph } from "@kakehashi/core";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { SpeakButton } from "@/components/speak-button";
import { StrokeOrder } from "@/components/stroke-order";
import { Badge, SectionTitle } from "@/components/ui";
import { useKanji } from "@/lib/dictionary";
import { useLang } from "@/lib/lang";

/**
 * One kanji: meanings, readings, stroke order, components, similar kanji and common words.
 * `kanjiHref` gives the link to another kanji.
 */
export function KanjiPanel({
  literal,
  kanjiHref,
}: {
  literal: string;
  kanjiHref: (literal: string) => string;
}) {
  const lang = useLang();
  const kanji = useKanji(true);
  const map = kanji.value;

  // Every kanji's strokes are sampled once; the similar kanji of each page are then cheap.
  const pool = useMemo(
    () =>
      map
        ? [...map.values()].flatMap((k) =>
            k.strokes.length > 0 ? [sampleGlyph(k.literal, k.strokes)] : [],
          )
        : null,
    [map],
  );
  const similar = useMemo(() => {
    const k = map?.get(literal);
    if (!map || !pool || !k || k.strokes.length === 0) return [];
    return findSimilarKanji(sampleGlyph(k.literal, k.strokes), pool, 8).flatMap((l) => {
      const found = map.get(l);
      return found ? [found] : [];
    });
  }, [map, pool, literal]);

  if (kanji.error) return <p className="text-muted">Could not load the kanji: {kanji.error}</p>;
  if (!map) return <div className="h-80 animate-pulse rounded-2xl bg-surface" />;

  const k = map.get(literal);
  if (!k) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
        <span lang="ja" className="font-serif-jp text-3xl text-ink">
          {literal}
        </span>
        <br />
        Not in the dictionary.
      </p>
    );
  }
  return <KanjiView k={k} similar={similar} lang={lang} kanjiHref={kanjiHref} />;
}

function KanjiView({
  k,
  similar,
  lang,
  kanjiHref,
}: {
  k: StaticKanji;
  similar: StaticKanji[];
  lang: "en" | "fr";
  kanjiHref: (literal: string) => string;
}) {
  const meanings = k.meanings[lang].length > 0 ? k.meanings[lang] : k.meanings.en;
  const linked = new Set(k.linkedComponents);

  return (
    <article className="space-y-12">
      <header className="grid items-start gap-8 xl:grid-cols-[minmax(0,20rem)_1fr]">
        {k.strokes.length > 0 ? (
          <StrokeOrder strokes={k.strokes} label={k.literal} />
        ) : (
          <div
            lang="ja"
            className="flex aspect-square items-center justify-center rounded-2xl border border-line bg-surface font-serif-jp text-[9rem]"
          >
            {k.literal}
          </div>
        )}
        <div>
          <h1 className="text-3xl font-semibold leading-tight">
            <span lang="ja" className="sr-only">
              {k.literal}
            </span>
            {meanings.join(", ")}
          </h1>
          {lang === "fr" && k.meanings.fr.length === 0 && (
            <p className="mt-1 text-xs text-muted">No French meanings yet — showing English</p>
          )}
          <dl className="mt-6 space-y-3">
            <Readings label="On'yomi" hint="Chinese-derived" readings={k.onReadings} />
            <Readings label="Kun'yomi" hint="native Japanese" readings={k.kunReadings} />
            <Readings label="Nanori" hint="in names" readings={k.nanori} />
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>{k.strokeCount} strokes</Badge>
            {k.grade && <Badge>{k.grade <= 6 ? `grade ${k.grade}` : "jōyō (secondary)"}</Badge>}
            {k.jlpt && <Badge title="Pre-2010 JLPT level (1 is hardest)">old JLPT {k.jlpt}</Badge>}
            {k.frequency && (
              <Badge title="Rank among the 2,500 most frequent kanji in newspapers">
                #{k.frequency} in frequency
              </Badge>
            )}
          </div>
        </div>
      </header>

      {k.componentTree && k.componentTree.children.length > 0 && (
        <section>
          <SectionTitle>Components</SectionTitle>
          <ComponentTree node={k.componentTree} linked={linked} kanjiHref={kanjiHref} />
        </section>
      )}

      {similar.length > 0 && (
        <section>
          <SectionTitle aside="by stroke shape">Similar kanji</SectionTitle>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-4">
            {similar.map((s) => {
              const meanings = s.meanings[lang].length > 0 ? s.meanings[lang] : s.meanings.en;
              return (
                <li key={s.literal}>
                  <Link
                    href={kanjiHref(s.literal)}
                    className="flex h-full gap-3 rounded-xl border border-line bg-surface px-3 py-2 transition hover:border-accent/40"
                  >
                    <span lang="ja" className="font-serif-jp text-3xl leading-none">
                      {s.literal}
                    </span>
                    <span className="min-w-0 self-center text-sm leading-snug text-muted">
                      {meanings.slice(0, 2).join(", ")}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {k.words.length > 0 && (
        <section>
          <SectionTitle>Common words</SectionTitle>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 2xl:grid-cols-6">
            {k.words.map((w) => (
              <li key={w.id}>
                <Link
                  href={`/search?q=${encodeURIComponent(w.text)}&id=${w.id}`}
                  className="flex items-baseline gap-2 rounded-xl border border-line bg-surface px-3 py-2 transition hover:border-accent/40"
                >
                  <span lang="ja" className="text-lg font-medium">
                    {w.text}
                  </span>
                  <span lang="ja" className="truncate text-sm text-muted">
                    {w.reading}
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

function Readings({ label, hint, readings }: { label: string; hint: string; readings: string[] }) {
  if (readings.length === 0) return null;
  return (
    <div className="flex gap-4">
      <dt className="w-24 shrink-0 pt-1 text-sm text-muted" title={hint}>
        {label}
      </dt>
      <dd lang="ja" className="flex flex-wrap gap-x-4 gap-y-1 text-xl">
        {readings.map((r) => (
          // Okurigana are written after a dot in KANJIDIC (た.べる).
          <span key={r}>
            <SpeakButton text={r.replace(/[.-]/g, "")}>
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

type TreeNode = NonNullable<StaticKanji["componentTree"]>;

function ComponentTree({
  node,
  linked,
  kanjiHref,
}: {
  node: TreeNode;
  linked: Set<string>;
  kanjiHref: (literal: string) => string;
}): ReactNode {
  return (
    <ul className="flex flex-wrap gap-3">
      {node.children.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the same component can appear twice
        <li key={i} className="rounded-2xl border border-line bg-surface p-3">
          <ComponentLabel node={c} linked={linked} kanjiHref={kanjiHref} />
          {c.children.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <ComponentTree node={c} linked={linked} kanjiHref={kanjiHref} />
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
}: {
  node: TreeNode;
  linked: Set<string>;
  kanjiHref: (literal: string) => string;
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
        {node.position && <span className="block">{node.position}</span>}
        {node.original && (
          <span lang="ja" className="block">
            from {node.original}
          </span>
        )}
      </span>
    </div>
  );
}
