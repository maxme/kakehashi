import type { Metadata } from "next";
import { Suspense } from "react";
import { ListView } from "@/components/list-view";

export const metadata: Metadata = { title: "List" };

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <ListById params={params} />
    </Suspense>
  );
}

async function ListById({ params }: Pick<PageProps<"/lists/[id]">, "params">) {
  const { id } = await params;
  return <ListView listId={Number(id)} />;
}
