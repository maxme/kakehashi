import type { Lang } from "@kakehashi/core";
import { messages } from "@/lib/i18n";

/**
 * One small picture per stroke: picture n shows the first n strokes, the last one in ink and the
 * earlier ones in grey, so the kanji can be learned stroke by stroke.
 */
export function StrokeSteps({
  strokes,
  label,
  lang,
}: {
  strokes: string[];
  label: string;
  lang: Lang;
}) {
  const m = messages(lang);
  return (
    <div className="@container">
      <ol className="grid grid-cols-3 gap-2 max-sm:@xs:grid-cols-4 sm:grid-cols-6 md:grid-cols-8">
        {strokes.map((d, n) => (
          <li
            key={d}
            className="relative aspect-square rounded-xl bg-surface p-1.5 shadow-(--shadow-card)"
          >
            <svg
              viewBox="0 0 109 109"
              role="img"
              aria-label={m.stroke.step(label, n + 1)}
              className="size-full fill-none stroke-[4] [stroke-linecap:round] [stroke-linejoin:round]"
            >
              <g className="stroke-line">
                {strokes.slice(0, n).map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <g className="stroke-ink">
                <path d={strokes[n]} />
              </g>
            </svg>
            <span className="absolute bottom-0.5 right-1.5 text-[0.65rem] text-muted">{n + 1}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
