import type { Metadata } from "next";
import { Suspense } from "react";
import { HistoryView } from "@/components/history-view";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <Suspense fallback={null}>
      <History />
    </Suspense>
  );
}

async function History() {
  return <HistoryView lang={await getLang()} />;
}
