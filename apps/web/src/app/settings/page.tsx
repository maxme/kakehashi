import type { Metadata } from "next";
import { Suspense } from "react";
import { JapaneseFontPicker } from "@/components/japanese-font-picker";
import { PalettePicker } from "@/components/palette-picker";
import { messages } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <Settings />
    </Suspense>
  );
}

/** Appearance choices kept in this browser: colour theme and Japanese fonts. */
async function Settings() {
  const lang = await getLang();
  const m = messages(lang).settings;
  return (
    <div className="mx-auto max-w-xl space-y-10">
      <div>
        <h1 className="text-3xl font-bold">{m.title}</h1>
        <p className="mt-2 text-muted">{m.intro}</p>
      </div>
      <PalettePicker lang={lang} />
      <JapaneseFontPicker lang={lang} />
    </div>
  );
}
