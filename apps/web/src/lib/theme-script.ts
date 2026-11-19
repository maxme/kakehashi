import { PALETTE_KEY, PALETTES, THEME_KEY } from "./theme-constants";

/**
 * Runs before the page paints (see the root layout), so a saved theme and colour theme never flash.
 * The default colour theme (matcha) has no data-palette attribute.
 */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;var p=localStorage.getItem("${PALETTE_KEY}");if(${JSON.stringify(PALETTES.filter((n) => n !== "matcha"))}.indexOf(p)>=0)document.documentElement.dataset.palette=p}catch(e){}`;
