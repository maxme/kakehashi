import { THEME_KEY } from "./theme-constants";

/** Runs before the page paints (see the root layout), so a saved theme never flashes. */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
