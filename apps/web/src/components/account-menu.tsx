"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";

/** Header links for signed-in users; a sign-in link otherwise. History, WaniKani and sign-out live under Profile. */
export function AccountMenu({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const profile = useRef<HTMLDivElement>(null);

  // Close the Profile menu on a click outside it.
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!profile.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (isPending) return <div className="h-5 w-24" aria-hidden />;
  if (!session) {
    return (
      <Link href="/login" className="shrink-0 text-sm font-medium text-accent hover:underline">
        {m.auth.signIn}
      </Link>
    );
  }
  const item = "block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-paper";
  return (
    <nav aria-label={m.nav.account} className="flex shrink-0 items-center gap-4 text-sm">
      <Link href="/lists" className="hover:text-accent">
        {m.nav.lists}
      </Link>
      <div ref={profile} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="rounded-full border border-line bg-surface px-3 py-1 hover:border-accent/40"
        >
          {m.nav.profile}
        </button>
        {open && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-2 w-44 space-y-1 rounded-2xl border border-line bg-surface p-2 shadow-lg"
          >
            <Link role="menuitem" href="/profile" className={item} onClick={() => setOpen(false)}>
              {m.profile.title}
            </Link>
            <Link role="menuitem" href="/settings" className={item} onClick={() => setOpen(false)}>
              {m.settings.title}
            </Link>
            <Link role="menuitem" href="/history" className={item} onClick={() => setOpen(false)}>
              {m.nav.history}
            </Link>
            <Link
              role="menuitem"
              href="/integrations"
              className={item}
              onClick={() => setOpen(false)}
            >
              WaniKani
            </Link>
            {session.user.role === "admin" && (
              <Link role="menuitem" href="/admin" className={item} onClick={() => setOpen(false)}>
                {m.admin.nav}
              </Link>
            )}
            <button
              role="menuitem"
              type="button"
              className={`${item} text-muted hover:text-ink`}
              onClick={async () => {
                setOpen(false);
                await authClient.signOut();
                router.refresh();
              }}
            >
              {m.auth.signOut}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
