"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";

/**
 * The header's menu, for everybody: history, settings and licences, then the account (sign in, or
 * profile, WaniKani and sign out). On wide screens the lists or the sign-in link are also beside it.
 */
export function AccountMenu({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close the menu on Escape or a click outside it.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const item = "block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-paper";
  return (
    <nav aria-label={m.nav.account} className="flex shrink-0 items-center gap-4 text-sm">
      {!isPending && (
        <Link
          href={session ? "/lists" : "/login"}
          className="hidden font-medium text-accent hover:underline sm:inline"
        >
          {session ? m.nav.lists : m.auth.signIn}
        </Link>
      )}
      <div ref={root} className="relative">
        <button
          ref={button}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={m.nav.menu}
          title={m.nav.menu}
          onClick={() => setOpen((o) => !o)}
          className="relative flex size-8 items-center justify-center rounded-full border border-line bg-surface text-muted transition after:absolute after:-inset-1.5 hover:text-ink"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
            strokeLinecap="round"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        {open && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-line bg-surface p-2 shadow-lg"
          >
            {session && (
              <Link role="menuitem" href="/lists" className={`${item} sm:hidden`} onClick={close}>
                {m.nav.lists}
              </Link>
            )}
            <Link role="menuitem" href="/vocabulaire" className={item} onClick={close}>
              {m.nav.vocabulary}
            </Link>
            <Link role="menuitem" href="/history" className={item} onClick={close}>
              {m.nav.history}
            </Link>
            <Link role="menuitem" href="/settings" className={item} onClick={close}>
              {m.settings.title}
            </Link>
            <Link role="menuitem" href="/licenses" className={item} onClick={close}>
              {m.nav.licences}
            </Link>
            <hr className={`my-1 border-line ${session ? "" : "sm:hidden"}`} />
            {session ? (
              <>
                <Link role="menuitem" href="/profile" className={item} onClick={close}>
                  {m.profile.title}
                </Link>
                <Link role="menuitem" href="/integrations" className={item} onClick={close}>
                  WaniKani
                </Link>
                {session.user.role === "admin" && (
                  <Link role="menuitem" href="/admin" className={item} onClick={close}>
                    {m.admin.nav}
                  </Link>
                )}
                <button
                  role="menuitem"
                  type="button"
                  className={`${item} text-muted hover:text-ink`}
                  onClick={async () => {
                    close();
                    await authClient.signOut();
                    router.refresh();
                  }}
                >
                  {m.auth.signOut}
                </button>
              </>
            ) : (
              <Link
                role="menuitem"
                href="/login"
                className={`${item} text-accent sm:hidden`}
                onClick={close}
              >
                {m.auth.signIn}
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
