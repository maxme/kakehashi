import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminReports } from "@/components/admin-reports";
import { AdminUsers } from "@/components/admin-users";
import { SentenceStats } from "@/components/sentence-stats";
import { auth } from "@/lib/auth";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Administration" };

// The session is read from the request headers, so the route is rendered on the server per request
// (a blocking route, so a non-admin gets the 404 before any output).
export const instant = false;

/** Only administrators see the page; for anyone else it does not exist (checked before any output). */
export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user.role !== "admin") notFound();
  return (
    <Suspense fallback={null}>
      <Admin selfId={session.user.id} />
    </Suspense>
  );
}

async function Admin({ selfId }: { selfId: string }) {
  const lang = await getLang();
  const m = messages(lang).admin;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{m.title}</h1>
        <p className="mt-2 text-muted">{m.intro}</p>
      </div>
      <AdminReports lang={lang} />
      <Suspense fallback={null}>
        <SentenceStats lang={lang} />
      </Suspense>
      <AdminUsers lang={lang} selfId={selfId} />
    </div>
  );
}
