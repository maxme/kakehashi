import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { messages } from "@/lib/i18n";

/** The logo, linking home; its label follows the interface language. */
export function HomeLink({ lang }: { lang: Lang }) {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-baseline gap-2"
      aria-label={messages(lang).homeLabel}
    >
      <span lang="ja" className="font-serif-jp text-xl font-bold text-accent">
        架け橋
      </span>
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">
        {messages(lang).siteName}
      </span>
    </Link>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer className="border-t border-line/70 py-6 text-center text-xs text-muted">
      {messages(lang).footer}
    </footer>
  );
}
