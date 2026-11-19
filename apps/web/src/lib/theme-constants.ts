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

/**
 * Light-mode colours of each colour theme, shown as the two-colour swatch on the profile page:
 * accent and secondary. Sakura, Kurenai, Kikyō, Asagi, Tokiwa, Kaki, Indigo, Yuzu and Sumi take
 * their pairs from the traditional combinations (Wada's Dictionary of Colour Combinations, as in
 * the Traditional Japanese Colors palette, combinations 48, 35, 116, 85, 38, 37, 42, 212 and 27).
 * Matcha is the house default.
 */
export const PALETTE_SWATCH: Record<Palette, [string, string]> = {
  matcha: ["#3a6330", "#8c8e58"],
  sakura: ["#b8356d", "#00558e"],
  ai: ["#443580", "#e5bc2a"],
  yuzu: ["#a37821", "#b31831"],
  sumi: ["#2c424a", "#f6bdc1"],
  kurenai: ["#ad242f", "#c1a19e"],
  kikyo: ["#614498", "#e5bcbc"],
  asagi: ["#006e93", "#cb6012"],
  tokiwa: ["#00873a", "#033983"],
  kaki: ["#b03f16", "#551c68"],
};
