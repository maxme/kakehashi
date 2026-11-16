"use client";

import type { Lang } from "@kakehashi/core";
import { messages } from "@/lib/i18n";
import { useThemeToggle } from "@/lib/theme";

/** Switches between light and dark mode; the choice is remembered in this browser. */
export function ThemeToggle({ lang }: { lang: Lang }) {
  const { next, toggle } = useThemeToggle();
  const label = messages(lang).theme;
  const text = next === "dark" ? label.toDark : label.toLight;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={text}
      title={text}
      className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition hover:text-ink after:absolute after:-inset-1.5"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-4 fill-none stroke-current stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {next === "dark" ? (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
