"use client";

import type { Lang } from "@kakehashi/core";
import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";
import {
  DEFAULT_EXAMPLE_FONT,
  DEFAULT_WORD_FONT,
  EXAMPLE_FONT_KEY,
  JA_FONTS,
  type JaFont,
  WORD_FONT_KEY,
} from "@/lib/theme-constants";

type Setting = { key: string; attribute: "jafontWord" | "jafontExample"; fallback: JaFont };

const WORDS: Setting = { key: WORD_FONT_KEY, attribute: "jafontWord", fallback: DEFAULT_WORD_FONT };
const EXAMPLES: Setting = {
  key: EXAMPLE_FONT_KEY,
  attribute: "jafontExample",
  fallback: DEFAULT_EXAMPLE_FONT,
};

/** The font saved for a setting, or its default. */
function saved(setting: Setting): JaFont {
  try {
    const value = localStorage.getItem(setting.key);
    if (JA_FONTS.includes(value as JaFont)) return value as JaFont;
  } catch {
    // Blocked storage: the default until the choice is made again.
  }
  return setting.fallback;
}

/** Lets the reader pick the Japanese typeface of words and of example sentences, per browser. */
export function JapaneseFontPicker({ lang }: { lang: Lang }) {
  const m = messages(lang).settings;
  const [words, setWords] = useState<JaFont>(DEFAULT_WORD_FONT);
  const [examples, setExamples] = useState<JaFont>(DEFAULT_EXAMPLE_FONT);
  useEffect(() => {
    setWords(saved(WORDS));
    setExamples(saved(EXAMPLES));
  }, []);

  const choose = (setting: Setting, font: JaFont, set: (f: JaFont) => void) => {
    const root = document.documentElement;
    if (font === setting.fallback) delete root.dataset[setting.attribute];
    else root.dataset[setting.attribute] = font;
    try {
      localStorage.setItem(setting.key, font);
    } catch {
      // Blocked storage: the choice lasts until the page is reloaded.
    }
    set(font);
  };

  const group = (
    title: string,
    setting: Setting,
    current: JaFont,
    set: (f: JaFont) => void,
    sample: string,
    sizeClass: string,
  ) => (
    <div className="space-y-2">
      <p className="text-sm font-medium">{title}</p>
      <div className="flex flex-wrap gap-2">
        {JA_FONTS.map((font) => (
          <button
            key={font}
            type="button"
            aria-pressed={current === font}
            onClick={() => choose(setting, font, set)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
              current === font
                ? "border-accent bg-accent-soft text-ink"
                : "border-line text-muted hover:border-accent/40 hover:text-ink"
            }`}
          >
            <span lang="ja" className={`jafont-preview ${fontClass(font)} ${sizeClass} text-ink`}>
              {sample}
            </span>
            {m.fonts[font]}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section aria-labelledby="japanese-fonts" className="space-y-4">
      <div>
        <h2 id="japanese-fonts" className="text-lg font-semibold">
          {m.japaneseFonts}
        </h2>
        <p className="text-sm text-muted">{m.japaneseFontsIntro}</p>
      </div>
      {group(m.fontWords, WORDS, words, setWords, "猫 ねこ", "text-3xl")}
      {group(m.fontExamples, EXAMPLES, examples, setExamples, "猫が好きです。", "text-2xl")}
    </section>
  );
}

/** Previews show each option's own face, whatever the saved setting is. */
function fontClass(font: JaFont): string {
  if (font === "mincho") return "font-serif-jp";
  if (font === "gothic") return "font-jp";
  if (font === "maru") return "font-maru-jp";
  return "font-system-jp";
}
