import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "neutral",
  title,
}: {
  children: ReactNode;
  tone?: "neutral" | "accent";
  title?: string;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap ${
        tone === "accent" ? "bg-accent-soft text-accent" : "bg-line/60 text-muted"
      }`}
    >
      {children}
    </span>
  );
}

/**
 * A section heading: the Japanese name of the section in brush-like serif (意味, 例文…), the
 * interface-language title beside it, and a rule that fades out.
 */
export function SectionTitle({
  children,
  ja,
  aside,
}: {
  children: ReactNode;
  /** The section's name in Japanese, shown as the heading's ornament. */
  ja?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <h2 className="flex shrink-0 items-baseline gap-2.5">
        {ja && (
          <span lang="ja" aria-hidden className="font-serif-jp text-lg font-bold text-accent">
            {ja}
          </span>
        )}
        <span className="text-xs font-bold tracking-[0.15em] text-muted uppercase">{children}</span>
      </h2>
      <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-line to-transparent" />
      {aside && <span className="shrink-0 text-xs text-muted">{aside}</span>}
    </div>
  );
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Marks occurrences of a word in a sentence. Conjugated forms rarely match the dictionary
 * form, so a word ending in kana is also matched without its last character (食べ-た).
 */
export function Highlight({ text, forms }: { text: string; forms: string[] }) {
  const variants = forms.flatMap((f) =>
    /[぀-ゟ]$/.test(f) && f.length > 1 ? [f, f.slice(0, -1)] : [f],
  );
  const unique = [...new Set(variants)].filter(Boolean).sort((a, b) => b.length - a.length);
  if (unique.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${unique.map(escapeRegExp).join("|")})`));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: parts of a fixed string
          <mark key={i} className="rounded-sm bg-highlight px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * Decoration at the top of the detail pane: a band of seigaiha waves fading downwards and, when
 * given, one large faint character as a watermark. Place it first in a `relative isolate` header.
 */
export function PaneOrnament({
  char,
  font = "font-serif-jp",
}: {
  char?: string;
  /** The Japanese typeface class of the watermark: serif for kanji, the word typeface for words. */
  font?: string;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -inset-x-4 -top-4 -z-10 h-56 overflow-hidden sm:-inset-x-6 lg:-inset-x-8 lg:-top-8 lg:rounded-t-3xl"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]">
        <div className="seigaiha absolute inset-0 text-accent opacity-[0.14]" />
      </div>
      {char && (
        <span
          lang="ja"
          className={`absolute -top-10 right-2 ${font} text-[13rem] leading-none font-bold text-accent opacity-[0.08] lg:right-6`}
        >
          {char}
        </span>
      )}
    </div>
  );
}
