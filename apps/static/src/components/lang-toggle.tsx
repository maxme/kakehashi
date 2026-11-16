"use client";

import type { Lang } from "@kakehashi/core";
import { messages } from "@/lib/i18n";
import { useLang, writeLang } from "@/lib/lang";

const LANGS = [
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
] as const satisfies readonly { code: Lang; label: string; name: string }[];

/** Chooses the language of meanings and translations. */
export function LangToggle() {
  const lang = useLang();
  return (
    <fieldset
      aria-label={messages(lang).meaningLanguage}
      className="flex rounded-full border border-line bg-surface p-0.5 text-xs font-semibold"
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          title={l.name}
          aria-pressed={lang === l.code}
          onClick={() => writeLang(l.code)}
          className={`relative rounded-full px-2.5 py-1 transition after:absolute after:inset-x-0 after:-inset-y-2.5 ${
            lang === l.code ? "bg-ink text-paper" : "text-muted hover:text-ink"
          }`}
        >
          {l.label}
        </button>
      ))}
    </fieldset>
  );
}
