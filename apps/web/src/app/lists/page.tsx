import type { Metadata } from "next";
import { Suspense } from "react";
import { ListsView } from "@/components/lists-view";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Lists" };

export default function ListsPage() {
  return (
    <Suspense fallback={null}>
      <Lists />
    </Suspense>
  );
}

async function Lists() {
  const lang = await getLang();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{messages(lang).account.listsTitle}</h1>
      <ListsView lang={lang} />
    </div>
  );
}
