"use client";

import Link from "next/link";
import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang";

/** The logo, linking home; its label follows the interface language. */
export function HomeLink() {
  const m = messages(useLang());
  return (
    <Link href="/" className="flex shrink-0 items-baseline gap-2" aria-label={m.homeLabel}>
      <span lang="ja" className="font-serif-jp text-xl font-bold text-accent">
        架け橋
      </span>
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">{m.siteName}</span>
    </Link>
  );
}

export function SiteFooter() {
  return <footer className="py-3" />;
}
