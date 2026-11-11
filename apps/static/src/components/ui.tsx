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
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${
        tone === "accent" ? "bg-accent-soft text-accent" : "bg-line/60 text-muted"
      }`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-2">
      <h2 className="text-xs font-bold tracking-[0.15em] text-muted uppercase">{children}</h2>
      {aside && <span className="text-xs text-muted">{aside}</span>}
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
