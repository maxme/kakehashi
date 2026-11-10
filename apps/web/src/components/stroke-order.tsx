"use client";

import { type CSSProperties, useState } from "react";

const STROKE_SECONDS = 0.5;

/** Draws a kanji stroke by stroke over a faint outline; click to replay. */
export function StrokeOrder({ strokes, label }: { strokes: string[]; label: string }) {
  const [run, setRun] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setRun((r) => r + 1)}
      title="Replay stroke order"
      className="group relative block aspect-square w-full rounded-2xl border border-line bg-surface p-4 transition hover:border-accent/50"
    >
      <svg
        key={run}
        viewBox="0 0 109 109"
        role="img"
        aria-label={`Stroke order of ${label}`}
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
      <span className="absolute right-3 bottom-2 text-xs text-muted opacity-0 transition group-hover:opacity-100">
        ↻ replay
      </span>
    </button>
  );
}
