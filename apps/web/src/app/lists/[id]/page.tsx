import type { Metadata } from "next";
import { Suspense } from "react";
import { ListView } from "@/components/list-view";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "List" };

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <Suspense fallback={null}>
      <ListById params={params} />
    </Suspense>
  );
}

async function ListById({ params }: Pick<PageProps<"/lists/[id]">, "params">) {
  const { id } = await params;
  const lang = await getLang();
  return <ListView listId={Number(id)} lang={lang} />;
}
