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

/** Build version (number of commits), set in next.config.ts. */
const VERSION = process.env.NEXT_PUBLIC_APP_VERSION;

export function SiteFooter() {
  return (
    <footer className="px-4 py-3 text-right text-xs text-muted/70 sm:px-6 lg:px-10">
      {VERSION && `v${VERSION}`}
    </footer>
  );
}
