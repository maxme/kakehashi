"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

/** Header links for signed-in users; a sign-in link otherwise. */
export function AccountMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="h-5 w-24" aria-hidden />;
  if (!session) {
    return (
      <Link href="/login" className="shrink-0 text-sm font-medium text-accent hover:underline">
        Sign in
      </Link>
    );
  }
  return (
    <nav aria-label="Account" className="flex shrink-0 items-center gap-4 text-sm">
      <Link href="/lists" className="hover:text-accent">
        Lists
      </Link>
      <Link href="/history" className="hover:text-accent">
        History
      </Link>
      <button
        type="button"
        className="text-muted hover:text-ink"
        onClick={async () => {
          await authClient.signOut();
          router.refresh();
        }}
      >
        Sign out
      </button>
    </nav>
  );
}
