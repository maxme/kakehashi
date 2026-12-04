import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Welcome } from "@/components/welcome";
import { getLang } from "@/lib/lang";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={null}>
      <HomeWelcome searchParams={searchParams} />
    </Suspense>
  );
}

// Reads the request's search params, so it sits inside Suspense (Cache Components).
async function HomeWelcome({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { kanji } = await searchParams;
  if (typeof kanji === "string" && kanji.trim()) {
    redirect(`/search?k=${encodeURIComponent(kanji.trim())}`);
  }
  return <Welcome lang={await getLang()} />;
}
