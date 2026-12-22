import { flattenComponents, kanjiReadingInWord, type Lang } from "@kakehashi/core";
import { type EntryDetails, strokePaths } from "@kakehashi/db";
import { StrokeOrder } from "@/components/stroke-order";
import { StrokeSteps } from "@/components/stroke-steps";
import { entry, kanji, search } from "@/lib/data";

const LABELS = {
  en: {
    readings: "Readings",
    meanings: "Meanings",
    jlpt: "JLPT",
    rank: "Rank",
    strokes: "Strokes",
    components: "Components",
    notFound: "Not in the dictionary",
    shared: "Shared by both",
    readingInWord: "Reading in the word",
  },
  fr: {
    readings: "Lectures",
    meanings: "Sens",
    jlpt: "JLPT",
    rank: "Rang",
    strokes: "Traits",
    components: "Composants",
    notFound: "Absent du dictionnaire",
    shared: "Commun aux deux",
    readingInWord: "Lecture dans le mot",
  },
} as const;

type KanjiSide = { kind: "kanji"; literal: string; data: Awaited<ReturnType<typeof kanji>> };
type WordSide = { kind: "word"; query: string; entry: EntryDetails | null };
type Side = KanjiSide | WordSide;

/** A single Han character is a kanji; anything else is looked up as a word. */
async function resolveSide(text: string, lang: Lang): Promise<Side> {
  if (/^\p{Script=Han}$/u.test(text)) {
    return { kind: "kanji", literal: text, data: await kanji(text) };
  }
  const { results } = await search(text, lang);
  const first = results[0];
  return { kind: "word", query: text, entry: first ? await entry(first.id, lang) : null };
}

const norm = (s: string) => s.trim().toLowerCase();

function listFor(side: Side, lang: Lang, field: "readings" | "meanings" | "components"): string[] {
  if (side.kind === "kanji") {
    const k = side.data;
    if (!k) return [];
    if (field === "readings") return [...new Set([...k.onReadings, ...k.kunReadings])];
    if (field === "meanings") return k.meanings[lang].length > 0 ? k.meanings[lang] : k.meanings.en;
    return k.componentTree ? [...new Set(flattenComponents(k.componentTree))] : [];
  }
  const e = side.entry;
  if (!e) return [];
  if (field === "readings") return [...new Set(e.readings.map((r) => r.text))];
  if (field === "meanings") {
    const senses = e.senses[lang].length > 0 ? e.senses[lang] : e.senses.en;
    return [...new Set(senses.flatMap((s) => s.glosses))];
  }
  return [];
}

function scalarFor(side: Side, field: "jlpt" | "rank" | "strokes"): string | number | null {
  if (side.kind === "kanji") {
    const k = side.data;
    if (!k) return null;
    if (field === "jlpt") return k.jlpt;
    if (field === "rank") return k.frequency;
    return k.strokeCount;
  }
  const e = side.entry;
  if (!e) return null;
  if (field === "jlpt") return e.jlpt;
  if (field === "rank") return e.rank;
  return null;
}

function headerOf(side: Side): string {
  return side.kind === "kanji" ? side.literal : side.query;
}

/**
 * Two entries side by side (`A #compare B`): a kanji, a word, or one of each. Values that both
 * sides share are highlighted; fields a word does not have (strokes, components) show a dash.
 */
export async function CompareDetails({ a, b, lang }: { a: string; b: string; lang: Lang }) {
  const [left, right] = await Promise.all([resolveSide(a, lang), resolveSide(b, lang)]);
  const m = LABELS[lang];

  const listRow = (label: string, field: "readings" | "meanings" | "components") => {
    const x = listFor(left, lang, field);
    const y = listFor(right, lang, field);
    const ys = new Set(y.map(norm));
    const xs = new Set(x.map(norm));
    return {
      label,
      cells: [
        x.map((v) => ({ v, shared: ys.has(norm(v)) })),
        y.map((v) => ({ v, shared: xs.has(norm(v)) })),
      ],
    };
  };

  const scalarRow = (label: string, field: "jlpt" | "rank" | "strokes") => {
    const x = scalarFor(left, field);
    const y = scalarFor(right, field);
    const text = (v: string | number | null) =>
      v === null ? [] : [{ v: String(v), shared: false }];
    const shared = field === "jlpt" && x !== null && x === y;
    return {
      label,
      cells: [text(x).map((c) => ({ ...c, shared })), text(y).map((c) => ({ ...c, shared }))],
    };
  };

  // A kanji next to a word: the reading the word gives that kanji.
  const kanjiSide = [left, right].find((s): s is KanjiSide => s.kind === "kanji");
  const wordSide = [left, right].find((s): s is WordSide => s.kind === "word");
  const reading =
    kanjiSide && wordSide?.entry
      ? kanjiReadingInWord(kanjiSide.literal, wordSide.entry.furigana)
      : null;
  const readingRow =
    reading === null
      ? []
      : [
          {
            label: m.readingInWord,
            cells:
              left.kind === "word"
                ? [[{ v: reading, shared: false }], []]
                : [[], [{ v: reading, shared: false }]],
          },
        ];

  const rows = [
    listRow(m.readings, "readings"),
    listRow(m.meanings, "meanings"),
    scalarRow(m.jlpt, "jlpt"),
    scalarRow(m.rank, "rank"),
    scalarRow(m.strokes, "strokes"),
    listRow(m.components, "components"),
    ...readingRow,
  ];

  const missing = (side: Side) => (side.kind === "kanji" ? !side.data : !side.entry);

  return (
    <article className="space-y-6">
      <h1 className="text-2xl font-semibold leading-tight">
        <span lang="ja">{headerOf(left)}</span>
        <span className="mx-3 text-muted">/</span>
        <span lang="ja">{headerOf(right)}</span>
      </h1>
      {[left, right].some((s) => s.kind === "kanji" && s.data) && (
        <div className="grid grid-cols-2 gap-4 md:gap-8">
          {[left, right].map((side) => {
            if (side.kind !== "kanji" || !side.data) return null;
            const strokes = strokePaths(side.data.strokeSvg);
            if (strokes.length === 0) return null;
            return (
              <div key={side.literal} className="space-y-4">
                <StrokeOrder strokes={strokes} label={side.literal} lang={lang} />
                {strokes.length > 1 && (
                  <StrokeSteps strokes={strokes} label={side.literal} lang={lang} />
                )}
              </div>
            );
          })}
        </div>
      )}
      {(missing(left) || missing(right)) && (
        <p className="text-sm text-muted">
          {missing(left) && (
            <span lang="ja">
              {headerOf(left)}: {m.notFound}.{" "}
            </span>
          )}
          {missing(right) && (
            <span lang="ja">
              {headerOf(right)}: {m.notFound}.
            </span>
          )}
        </p>
      )}
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th className="w-32 py-2 pr-4 font-normal" />
            <th lang="ja" className="py-2 pr-4 font-medium text-ink">
              {headerOf(left)}
            </th>
            <th lang="ja" className="py-2 font-medium text-ink">
              {headerOf(right)}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line align-top">
              <th scope="row" className="py-3 pr-4 text-left font-normal text-muted">
                {row.label}
              </th>
              {row.cells.map((cell, i) => (
                <td key={i === 0 ? "left" : "right"} className="py-3 pr-4 last:pr-0">
                  {cell.length === 0 ? (
                    <span className="text-muted">—</span>
                  ) : (
                    <ul className="flex flex-wrap gap-x-3 gap-y-1">
                      {cell.map((c) => (
                        <li
                          key={c.v}
                          lang={
                            /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}/u.test(c.v)
                              ? "ja"
                              : undefined
                          }
                          className={c.shared ? "font-semibold text-accent" : undefined}
                          title={c.shared ? m.shared : undefined}
                        >
                          {c.v}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted">
        {m.shared}: <span className="font-semibold text-accent">●</span>
      </p>
    </article>
  );
}
