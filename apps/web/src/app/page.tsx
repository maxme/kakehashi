import { Suspense } from "react";
import { Welcome } from "@/components/welcome";
import { getLang } from "@/lib/lang";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeWelcome />
    </Suspense>
  );
}

async function HomeWelcome() {
  return <Welcome lang={await getLang()} />;
}
