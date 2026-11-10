import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WordDetails } from "@/components/word-details";
import { entry } from "@/lib/data";
import { getLang } from "@/lib/lang";

const parseId = (id: string) => (/^\d+$/.test(id) ? Number(id) : null);

export async function generateMetadata({ params }: PageProps<"/word/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const e = id === null ? null : await entry(id, "en");
  if (!e) return { title: "Word not found" };
  const head = e.kanji[0]?.text ?? e.readings[0]?.text ?? "";
  return {
    title: head,
    description: e.senses.en
      .slice(0, 3)
      .flatMap((s) => s.glosses)
      .join("; "),
  };
}

export default function WordPage({ params }: PageProps<"/word/[id]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface" />}>
      <Word params={params} />
    </Suspense>
  );
}

async function Word({ params }: Pick<PageProps<"/word/[id]">, "params">) {
  const id = parseId((await params).id);
  const lang = await getLang();
  const e = id === null ? null : await entry(id, lang);
  if (!e) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <WordDetails entry={e} lang={lang} />
    </div>
  );
}
