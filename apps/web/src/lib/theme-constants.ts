/** localStorage key for the reader's theme choice ("light" or "dark"). */
export const THEME_KEY = "theme";

/** localStorage key for the colour theme (an accent palette, see globals.css). */
export const PALETTE_KEY = "palette";

/** Colour themes, in the order the profile page lists them. */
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
/** The colour theme when the reader has not chosen one. */
export const DEFAULT_PALETTE: Palette = "kikyo";

/**
 * Light-mode colours of each colour theme, as the three-colour swatch on the profile page and the
 * rule under the header: accent, secondary and tertiary. Each theme is one traditional combination
 * from Wada's Dictionary of Colour Combinations (as in the Traditional Japanese Colors palette),
 * combinations 170, 125, 212, 139, 228, 196, 131, 146 and 198 (Kikyō is the house default).
 * The Sakura, Yuzu and Kaki accents are slightly darkened from the originals so that small accent
 * text stays readable (WCAG AA, 4.5:1) on the paper and on the pale accent tint.
 */
export const PALETTE_SWATCH: Record<Palette, [string, string, string]> = {
  matcha: ["#3a6330", "#8c8e58", "#dcab77"],
  sakura: ["#b2336a", "#f9b900", "#551c68"],
  ai: ["#373f68", "#008ea5", "#d6b8aa"],
  yuzu: ["#86621b", "#b31831", "#a2b2cd"],
  sumi: ["#001231", "#a2b2cd", "#c0c7c6"],
  kurenai: ["#ad242f", "#c0c7c6", "#fff3b2"],
  kikyo: ["#614498", "#b4dae9", "#b7bc21"],
  asagi: ["#00737c", "#c37608", "#d86310"],
  tokiwa: ["#00733a", "#c49007", "#6c6037"],
  kaki: ["#a24813", "#3a9764", "#ffe100"],
};

/** localStorage key for the Japanese font of words (headwords, readings, glosses in Japanese). */
export const WORD_FONT_KEY = "jafont-word";
/** localStorage key for the Japanese font of example sentences. */
export const EXAMPLE_FONT_KEY = "jafont-example";

/**
 * Japanese typefaces the reader can pick. "mincho" is the serif face (Noto Serif JP), "gothic"
 * the sans-serif (Noto Sans JP), "maru" a rounded sans-serif (Zen Maru Gothic), "system" the face
 * the operating system uses for Japanese.
 */
export const JA_FONTS = ["mincho", "gothic", "maru", "system"] as const;
export type JaFont = (typeof JA_FONTS)[number];
/** Words are shown in the serif face and example sentences in the sans-serif one, as before. */
export const DEFAULT_WORD_FONT: JaFont = "mincho";
export const DEFAULT_EXAMPLE_FONT: JaFont = "gothic";
