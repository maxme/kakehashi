import type { Metadata } from "next";
import { Suspense } from "react";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Licences" };

export default function LicensesPage() {
  return (
    <Suspense fallback={null}>
      <Licenses />
    </Suspense>
  );
}

async function Licenses() {
  const t = messages(await getLang()).licenses;
  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="text-muted">{t.intro}</p>
      <ul className="space-y-3">
        {t.sources.map((s) => (
          <li key={s.name} className="rounded-2xl border border-line bg-surface p-4">
            <p className="font-medium">{s.name}</p>
            <p className="mt-1 text-sm text-muted">{s.use}</p>
            <p className="mt-2 text-sm">
              {s.licence} ·{" "}
              <a href={s.url} className="text-accent hover:underline">
                {s.url}
              </a>
            </p>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">{t.machine}</p>
    </article>
  );
}
