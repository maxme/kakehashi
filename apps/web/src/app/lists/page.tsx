import type { Metadata } from "next";
import { ListsView } from "@/components/lists-view";

export const metadata: Metadata = { title: "Lists" };

export default function ListsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Lists</h1>
      <ListsView />
    </div>
  );
}
