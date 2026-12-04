import type { Metadata } from "next";
import { Inter, Noto_Sans_JP, Noto_Serif_JP, Zen_Maru_Gothic } from "next/font/google";
import { Suspense } from "react";
import { AccountMenu } from "@/components/account-menu";
import { LangToggle } from "@/components/lang-toggle";
import { SearchBox } from "@/components/search-box";
import { HomeLink, SiteFooter } from "@/components/site-chrome";
import { ThemeToggle } from "@/components/theme-toggle";
import { getLang } from "@/lib/lang";
import { langScript } from "@/lib/lang-script";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const notoSans = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700"],
  preload: false,
});
const zenMaru = Zen_Maru_Gothic({
  variable: "--font-zen-maru",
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

// The interface language is read from the cookie, so these parts render inside Suspense.
async function CurrentLangToggle() {
  return <LangToggle lang={await getLang()} />;
}
async function CurrentSearchBox() {
  return <SearchBox lang={await getLang()} />;
}
async function CurrentAccountMenu() {
  return <AccountMenu lang={await getLang()} />;
}
async function CurrentThemeToggle() {
  return <ThemeToggle lang={await getLang()} />;
}
async function CurrentHomeLink() {
  return <HomeLink lang={await getLang()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSans.variable} ${notoSerif.variable} ${zenMaru.variable} h-full antialiased`}
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant scripts, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript + langScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky -top-11 z-10 sm:top-0 bg-paper/85 backdrop-blur">
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[3px]"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--accent), var(--accent-2), var(--accent-3))",
            }}
          />
          <div className="mx-auto flex max-w-none flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0 lg:px-10">
            <Suspense fallback={<HomeLink lang="en" />}>
              <CurrentHomeLink />
            </Suspense>
            <div className="order-last min-w-0 flex-1 basis-full sm:order-none sm:basis-auto">
              <Suspense>
                <CurrentSearchBox />
              </Suspense>
            </div>
            <Suspense fallback={<LangToggle lang="en" />}>
              <CurrentLangToggle />
            </Suspense>
            <Suspense fallback={<ThemeToggle lang="en" />}>
              <CurrentThemeToggle />
            </Suspense>
            <Suspense fallback={<AccountMenu lang="en" />}>
              <CurrentAccountMenu />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-none flex-1 px-4 py-8 sm:px-6 lg:px-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
