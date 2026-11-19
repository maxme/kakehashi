import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PalettePicker } from "@/components/palette-picker";
import { auth } from "@/lib/auth";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Profile" };

// The session is read from the request headers: render per request, and redirect before any output.
export const instant = false;

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const lang = await getLang();
  const m = messages(lang).profile;
  const { user } = session;
  const created = new Date(user.createdAt).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "long",
  });
  const rows: [string, string][] = [
    [m.name, user.name],
    [m.email, user.email],
    [m.role, user.role === "admin" ? m.roleAdmin : m.roleUser],
    [m.memberSince, created],
  ];
  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-2xl font-bold text-accent"
        >
          {user.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div>
          <h1 className="text-3xl font-bold">{m.title}</h1>
          <p className="mt-1 text-muted">{m.intro}</p>
        </div>
      </div>
      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="sm:col-span-2">{value}</dd>
          </div>
        ))}
      </dl>
      <PalettePicker lang={lang} />
    </div>
  );
}
