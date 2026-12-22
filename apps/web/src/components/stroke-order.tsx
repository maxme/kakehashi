"use client";

import type { Lang } from "@kakehashi/core";
import { type CSSProperties, useState } from "react";
import { messages } from "@/lib/i18n";

const STROKE_SECONDS = 0.5;

/** Draws a kanji stroke by stroke over a faint outline; click to replay. */
export function StrokeOrder({
  strokes,
  label,
  compact = false,
  lang,
}: {
  strokes: string[];
  label: string;
  lang: Lang;
  /** Small version for kanji cards: less padding, no "replay" hint. */
  compact?: boolean;
}) {
  const [run, setRun] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setRun((r) => r + 1)}
      title={messages(lang).stroke.replay}
      className={`group relative block aspect-square w-full rounded-2xl bg-surface shadow-(--shadow-card) transition hover:shadow-(--shadow-lift) ${compact ? "p-1.5" : "p-4"}`}
    >
      <svg
        key={run}
        viewBox="0 0 109 109"
        role="img"
        aria-label={messages(lang).stroke.of(label)}
        className="size-full fill-none stroke-[3.2] [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <g className="stroke-line" strokeDasharray="2 2">
          <path d="M54.5 0v109M0 54.5h109" strokeWidth="0.6" />
        </g>
        <g className="stroke-line">
          {strokes.map((d) => (
            <path key={`bg-${d}`} d={d} />
          ))}
        </g>
        <g className="stroke-ink">
          {strokes.map((d, i) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="stroke-draw"
              style={
                {
                  "--stroke-duration": `${STROKE_SECONDS}s`,
                  "--stroke-delay": `${i * STROKE_SECONDS}s`,
                } as CSSProperties
              }
            />
          ))}
        </g>
      </svg>
      {!compact && (
        <span className="absolute right-3 bottom-2 text-xs text-muted transition group-hover:text-accent">
          ↻ {messages(lang).stroke.again}
        </span>
      )}
    </button>
  );
}
