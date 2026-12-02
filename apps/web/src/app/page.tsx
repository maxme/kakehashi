import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Welcome } from "@/components/welcome";
import { getLang } from "@/lib/lang";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { kanji } = await searchParams;
  if (typeof kanji === "string" && kanji.trim()) {
    redirect(`/search?k=${encodeURIComponent(kanji.trim())}`);
  }
  return (
    <Suspense fallback={null}>
      <HomeWelcome />
    </Suspense>
  );
}

async function HomeWelcome() {
  return <Welcome lang={await getLang()} />;
}
