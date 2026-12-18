import {
  DEFAULT_PALETTE,
  EXAMPLE_FONT_KEY,
  JA_FONTS,
  PALETTE_KEY,
  PALETTES,
  THEME_KEY,
  WORD_FONT_KEY,
} from "./theme-constants";

/**
 * Runs before the page paints (see the root layout), so a saved theme, colour theme and Japanese
 * fonts never flash. The default colour theme (kikyo) and the default fonts have no data
 * attribute: the stylesheet gives them.
 */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;var p=localStorage.getItem("${PALETTE_KEY}");if(${JSON.stringify(PALETTES.filter((n) => n !== DEFAULT_PALETTE))}.indexOf(p)>=0)document.documentElement.dataset.palette=p;var w=localStorage.getItem("${WORD_FONT_KEY}");if(${JSON.stringify(JA_FONTS)}.indexOf(w)>=0)document.documentElement.dataset.jafontWord=w;var e=localStorage.getItem("${EXAMPLE_FONT_KEY}");if(${JSON.stringify(JA_FONTS)}.indexOf(e)>=0)document.documentElement.dataset.jafontExample=e}catch(x){}`;
