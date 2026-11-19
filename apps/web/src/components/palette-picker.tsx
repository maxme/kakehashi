"use client";

import type { Lang } from "@kakehashi/core";
import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";
import { PALETTE_KEY, PALETTE_SWATCH, PALETTES, type Palette } from "@/lib/theme-constants";

/** The colour theme in effect: the saved one, otherwise matcha (the default). */
function savedPalette(): Palette {
  try {
    const saved = localStorage.getItem(PALETTE_KEY);
    if (PALETTES.includes(saved as Palette)) return saved as Palette;
  } catch {
    // Blocked storage: matcha until the choice is made again.
  }
  return "matcha";
}

/** Lets the reader pick a colour theme; it applies at once and is remembered in this browser. */
export function PalettePicker({ lang }: { lang: Lang }) {
  const m = messages(lang).profile;
  const [current, setCurrent] = useState<Palette>("matcha");
  useEffect(() => setCurrent(savedPalette()), []);

  const choose = (palette: Palette) => {
    const root = document.documentElement;
    if (palette === "matcha") delete root.dataset.palette;
    else root.dataset.palette = palette;
    try {
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      // Blocked storage: the choice lasts until the page is reloaded.
    }
    setCurrent(palette);
  };

  return (
    <section aria-labelledby="colour-theme" className="space-y-3">
      <div>
        <h2 id="colour-theme" className="text-lg font-semibold">
          {m.colourTheme}
        </h2>
        <p className="text-sm text-muted">{m.colourThemeIntro}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {PALETTES.map((palette) => (
          <button
            key={palette}
            type="button"
            aria-pressed={current === palette}
            onClick={() => choose(palette)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
              current === palette
                ? "border-accent bg-accent-soft text-ink"
                : "border-line text-muted hover:border-accent/40 hover:text-ink"
            }`}
          >
            <span aria-hidden className="flex">
              <span
                className="size-4 rounded-full border border-line"
                style={{ background: PALETTE_SWATCH[palette][0] }}
              />
              <span
                className="-ml-1.5 size-4 rounded-full border border-line"
                style={{ background: PALETTE_SWATCH[palette][1] }}
              />
            </span>
            {m.palettes[palette]}
          </button>
        ))}
      </div>
    </section>
  );
}
