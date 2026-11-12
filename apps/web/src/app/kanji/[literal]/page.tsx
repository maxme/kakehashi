import type { ComponentNode } from "@kakehashi/core";
import { strokePaths } from "@kakehashi/db";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SpeakButton } from "@/components/speak-button";
import { StrokeOrder } from "@/components/stroke-order";
import { Badge, SectionTitle } from "@/components/ui";
import { kanji } from "@/lib/data";
import { modelLabel } from "@/lib/labels";
import { getLang } from "@/lib/lang";

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function generateMetadata({
  params,
}: PageProps<"/kanji/[literal]">): Promise<Metadata> {
  const literal = decode((await params).literal);
  const k = await kanji(literal);
  return k
    ? { title: `${literal} — ${k.meanings.en.slice(0, 3).join(", ")}` }
    : { title: "Kanji not found" };
}

export default function KanjiPage({ params }: PageProps<"/kanji/[literal]">) {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface" />}>
      <Kanji params={params} />
    </Suspense>
  );
}

async function Kanji({ params }: Pick<PageProps<"/kanji/[literal]">, "params">) {
  const literal = decode((await params).literal);
  const [k, lang] = await Promise.all([kanji(literal), getLang()]);
  if (!k) notFound();

  const meanings = k.meanings[lang].length > 0 ? k.meanings[lang] : k.meanings.en;
  const strokes = strokePaths(k.strokeSvg);

  return (
    <article className="mx-auto max-w-4xl space-y-12">
      <header className="grid items-start gap-8 sm:grid-cols-[minmax(0,15rem)_1fr]">
        {strokes.length > 0 ? (
          <StrokeOrder strokes={strokes} label={literal} />
        ) : (
          <div
            lang="ja"
            className="flex aspect-square items-center justify-center rounded-2xl border border-line bg-surface font-serif-jp text-[9rem]"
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
            <p className="mt-1 text-xs text-muted">No French meanings yet — showing English</p>
          )}
          {lang === "fr" && k.meanings.fr.length > 0 && k.frModel && (
            <p className="mt-2">
              <Badge title={`Machine-translated from English by ${k.frModel}`}>
                Machine translation · {modelLabel(k.frModel)}
              </Badge>
            </p>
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
          <ComponentTree node={k.componentTree} linked={new Set(k.linkedComponents)} />
        </section>
      )}

      {k.words.length > 0 && (
        <section>
          <SectionTitle>Common words</SectionTitle>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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

/** Nested components; those with their own kanji page are links. */
function ComponentTree({ node, linked }: { node: ComponentNode; linked: Set<string> }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {node.children.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the same component can appear twice
        <li key={i} className="rounded-2xl border border-line bg-surface p-3">
          <ComponentLabel node={c} linked={linked} />
          {c.children.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <ComponentTree node={c} linked={linked} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ComponentLabel({ node, linked }: { node: ComponentNode; linked: Set<string> }) {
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
        <Link href={`/kanji/${encodeURIComponent(target)}`} className="hover:text-accent">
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
