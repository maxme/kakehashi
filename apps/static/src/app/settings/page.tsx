"use client";

import { JapaneseFontPicker } from "@/components/japanese-font-picker";
import { PalettePicker } from "@/components/palette-picker";
import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang";

/** Appearance choices kept in this browser: colour theme and Japanese fonts. */
export default function SettingsPage() {
  const lang = useLang();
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
