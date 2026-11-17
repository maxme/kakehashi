import type { Metadata } from "next";
import { Suspense } from "react";
import { IntegrationsView } from "@/components/integrations-view";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "WaniKani" };

export default function IntegrationsPage() {
  return (
    <Suspense fallback={null}>
      <Integrations />
    </Suspense>
  );
}

async function Integrations() {
  const lang = await getLang();
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">{messages(lang).integrations.title}</h1>
      <IntegrationsView lang={lang} />
    </div>
  );
}
