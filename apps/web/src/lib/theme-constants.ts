/** localStorage key for the reader's theme choice ("light" or "dark"). */
export const THEME_KEY = "theme";

/** localStorage key for the colour theme (an accent palette, see globals.css). */
export const PALETTE_KEY = "palette";

/** Colour themes, in the order the profile page lists them. "matcha" is the default. */
export const PALETTES = [
  "matcha",
  "sakura",
  "ai",
  "yuzu",
  "sumi",
  "kurenai",
  "kikyo",
  "asagi",
  "tokiwa",
  "kaki",
] as const;
export type Palette = (typeof PALETTES)[number];

/** Accent colour of each palette in light mode, shown as the swatch on the profile page. */
export const PALETTE_SWATCH: Record<Palette, string> = {
  matcha: "#3a6330",
  sakura: "#b0446a",
  ai: "#2f4a8a",
  yuzu: "#9a6a00",
  sumi: "#3d3d3d",
  kurenai: "#ad242f",
  kikyo: "#614498",
  asagi: "#00737c",
  tokiwa: "#00733a",
  kaki: "#b03f16",
};
