import type { Metadata } from "next";
import { Inter, Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/account-menu";
import { LangToggle } from "@/components/lang-toggle";
import { SearchBox } from "@/components/search-box";
import { getLang } from "@/lib/lang";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const notoSans = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700"],
  preload: false,
});
const notoSerif = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  weight: ["500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Kakehashi — Japanese dictionary", template: "%s · Kakehashi" },
  description:
    "A Japanese ⇄ English / French dictionary with kanji breakdowns and example sentences.",
};

async function CurrentLangToggle() {
  return <LangToggle lang={await getLang()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSans.variable} ${notoSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-10 border-b border-line/70 bg-paper/85 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-none items-center gap-4 px-4 sm:px-6 lg:px-10">
            <Link
              href="/"
              className="flex shrink-0 items-baseline gap-2"
              aria-label="Kakehashi home"
            >
              <span lang="ja" className="font-serif-jp text-xl font-bold text-accent">
                架け橋
              </span>
              <span className="hidden text-sm font-semibold tracking-wide sm:inline">
                Kakehashi
              </span>
            </Link>
            <div className="flex-1">
              <Suspense>
                <SearchBox />
              </Suspense>
            </div>
            <Suspense fallback={<LangToggle lang="en" />}>
              <CurrentLangToggle />
            </Suspense>
            <AccountMenu />
          </div>
        </header>
        <main className="mx-auto w-full max-w-none flex-1 px-4 py-8 sm:px-6 lg:px-10">
          {children}
        </main>
        <footer className="border-t border-line/70 py-6 text-center text-xs text-muted">
          Data: JMdict &amp; KANJIDIC2 (EDRDG, CC BY-SA 4.0) · KanjiVG (CC BY-SA 3.0) · Tatoeba (CC
          BY 2.0 FR)
        </footer>
      </body>
    </html>
  );
}
