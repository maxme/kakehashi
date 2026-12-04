"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { messages } from "@/lib/i18n";

const LANGS = [
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
] as const;

/** Chooses the language of meanings and translations (stored in a cookie). */
export function LangToggle({ lang: serverLang }: { lang: "en" | "fr" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Local state: router.refresh() re-renders the page but not always this layout slot.
  const [lang, setLang] = useState(serverLang);
  useEffect(() => {
    setLang(serverLang);
    document.documentElement.lang = serverLang;
  }, [serverLang]);

  const choose = (code: "en" | "fr") => {
    setLang(code);
    document.documentElement.lang = code;
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every browser yet
    document.cookie = `lang=${code}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  };

  return (
    <fieldset
      aria-label={messages(lang).meaningLanguage}
      className={`flex rounded-full border border-line bg-surface p-0.5 text-xs font-semibold ${pending ? "opacity-60" : ""}`}
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          title={l.name}
          aria-pressed={lang === l.code}
          onClick={() => choose(l.code)}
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
