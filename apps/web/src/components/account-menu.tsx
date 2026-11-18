"use client";

import type { Lang } from "@kakehashi/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { messages } from "@/lib/i18n";

/** Header links for signed-in users; a sign-in link otherwise. */
export function AccountMenu({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="h-5 w-24" aria-hidden />;
  if (!session) {
    return (
      <Link href="/login" className="shrink-0 text-sm font-medium text-accent hover:underline">
        {m.auth.signIn}
      </Link>
    );
  }
  return (
    <nav aria-label={m.nav.account} className="flex shrink-0 items-center gap-4 text-sm">
      <Link href="/lists" className="hover:text-accent">
        {m.nav.lists}
      </Link>
      <Link href="/history" className="hover:text-accent">
        {m.nav.history}
      </Link>
      <Link href="/integrations" className="hover:text-accent">
        WaniKani
      </Link>
      {session.user.role === "admin" && (
        <Link href="/admin" className="hover:text-accent">
          {m.admin.nav}
        </Link>
      )}
      <button
        type="button"
        className="text-muted hover:text-ink"
        onClick={async () => {
          await authClient.signOut();
          router.refresh();
        }}
      >
        {m.auth.signOut}
      </button>
    </nav>
  );
}
