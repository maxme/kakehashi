"use client";

import type { FuriganaSegment, Lang } from "@kakehashi/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SaveToLists } from "@/components/save-to-lists";
import { copy } from "../slang/argot-data";

/** A word as shown on the page, with its text in the reader's language. */
export type ThemeItem = {
  n: number;
  word: string;
  reading: string;
  registers: string[];
  meaning: string;
  note: string;
  example: [string, string];
  /** The title and the example, each split so that every kanji group has its reading. */
  wordSegments: FuriganaSegment[];
  exampleSegments: FuriganaSegment[];
  entryId: number | null;
  /** The dictionary search that opens this word's entry. */
  dictionaryHref: string;
};

export type ThemeGroup = {
  id: number;
  title: string;
  intro: string;
  items: ThemeItem[];
};

/** One kanji group, whose reading is shown when it is clicked. */
function KanjiButton({ text, reading, label }: { text: string; reading: string; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={open}
      title={label}
      onClick={() => setOpen((v) => !v)}
      className="cursor-pointer rounded-sm hover:text-accent aria-pressed:text-accent"
    >
      <ruby>
        {text}
        {open && <rt className="text-[0.5em] font-normal">{reading}</rt>}
      </ruby>
    </button>
  );
}

/** Japanese text where each kanji group can show its reading (furigana) on click. */
function Furigana({ segments, label }: { segments: FuriganaSegment[]; label: string }) {
  let offset = 0;
  return segments.map((s) => {
    // The offset of a segment in its sentence is unique and never changes, so it is a stable key.
    const key = offset;
    offset += s.text.length;
    return s.reading ? (
      <KanjiButton key={key} text={s.text} reading={s.reading} label={label} />
    ) : (
      <span key={key}>{s.text}</span>
    );
  });
}

/** A speaker: read the text aloud with the browser's Japanese voice. */
function ListenButton({ text, label }: { text: string; label: string }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported("speechSynthesis" in window), []);
  if (!supported) return null;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "ja-JP";
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }}
      className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-muted hover:text-accent"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-3.5 fill-none stroke-current stroke-2"
        strokeLinejoin="round"
      >
        <path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
      </svg>
    </button>
  );
}

/** An open book: the dictionary. */
function BookIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4 fill-none stroke-current stroke-2"
      strokeLinejoin="round"
    >
      <path d="M12 6c-1.5-1.3-3.6-2-6-2H3v14h3c2.4 0 4.5.7 6 2 1.5-1.3 3.6-2 6-2h3V4h-3c-2.4 0-4.5.7-6 2zM12 6v14" />
    </svg>
  );
}

/** The word list by chapter. Readings can be hidden; each word links to its dictionary entry. */
export function ThemeList({ groups, lang }: { groups: ThemeGroup[]; lang: Lang }) {
  const [showReadings, setShowReadings] = useState(true);
  const t = copy[lang];

  return (
    <>
      <div className="mb-1 flex justify-end">
        <button
          type="button"
          aria-pressed={!showReadings}
          onClick={() => setShowReadings((v) => !v)}
          className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted transition hover:text-ink"
        >
          {showReadings ? t.hideReadings : t.showReadings}
        </button>
      </div>

      {groups.map((g) => (
        <section key={g.id} className="mt-4 first:mt-0">
          <header className="border-b border-line pb-1.5">
            <p className="text-xs font-bold tracking-[0.15em] text-muted uppercase">
              {t.chapter} {g.id}
            </p>
            <h2 className="text-xl font-semibold">{g.title}</h2>
            <p className="text-sm text-muted">{g.intro}</p>
          </header>
          <ol className="divide-y divide-line">
            {g.items.map((it) => (
              <li key={it.n} className="py-2 sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-x-4">
                <div className="flex flex-wrap items-baseline gap-x-2 sm:block">
                  <h3 lang="ja" className="font-serif-jp text-xl font-bold">
                    <Furigana segments={it.wordSegments} label={t.kanjiReading} />
                  </h3>
                  <p lang="ja" className={`text-xs text-muted ${showReadings ? "" : "hidden"}`}>
                    {it.reading}
                  </p>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="font-semibold text-accent">{it.meaning}</p>
                    <ul className="flex flex-wrap gap-1">
                      {it.registers.map((r) => (
                        <li
                          key={r}
                          className="rounded-full border border-line px-1.5 text-[0.68rem] leading-5 text-muted"
                        >
                          {r}
                        </li>
                      ))}
                    </ul>
                    <div className="ml-auto flex shrink-0 items-center gap-1.5">
                      <ListenButton text={it.reading} label={t.listenWord} />
                      <Link
                        href={it.dictionaryHref}
                        aria-label={t.seeDictionary}
                        title={t.seeDictionary}
                        className="flex size-6 items-center justify-center rounded-full border border-line text-muted hover:text-accent"
                      >
                        <BookIcon />
                      </Link>
                      {it.entryId && <SaveToLists entryId={it.entryId} lang={lang} compact />}
                    </div>
                  </div>
                  <p className="text-sm leading-snug text-ink/80">{it.note}</p>
                  <p className="flex flex-wrap items-baseline gap-x-3 border-l-2 border-accent-2 pl-2.5 text-sm">
                    <span lang="ja" className="font-serif-jp">
                      <Furigana segments={it.exampleSegments} label={t.kanjiReading} />
                    </span>
                    <ListenButton text={it.example[0]} label={t.listenExample} />
                    <span className="text-muted">{it.example[1]}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
