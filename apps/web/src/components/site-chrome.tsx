import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { messages } from "@/lib/i18n";

/** The logo, linking home; its label follows the interface language. */
export function HomeLink({ lang }: { lang: Lang }) {
  return (
    <Link
      href="/"
      className="group flex shrink-0 items-center gap-2.5"
      aria-label={messages(lang).homeLabel}
    >
      {/* A seal (hanko) with 橋, slightly turned as if stamped by hand. */}
      <span
        lang="ja"
        aria-hidden
        className="flex size-8 -rotate-6 items-center justify-center rounded-md bg-accent font-serif-jp text-lg font-bold text-paper shadow-sm ring-1 ring-accent/30 ring-offset-1 ring-offset-paper transition group-hover:rotate-0"
      >
        橋
      </span>
      <span lang="ja" className="font-serif-jp text-xl font-bold">
        架け橋
      </span>
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">
        {messages(lang).siteName}
      </span>
    </Link>
  );
}

/** Build version (number of commits), set in next.config.ts. */
const VERSION = process.env.NEXT_PUBLIC_APP_VERSION;

export function SiteFooter() {
  return (
    <footer className="px-4 py-3 text-right text-xs text-muted/70 sm:px-6 lg:px-10">
      {VERSION && `v${VERSION}`}
    </footer>
  );
}
