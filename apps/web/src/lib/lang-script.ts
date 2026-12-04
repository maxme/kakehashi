/**
 * Runs before the page paints (see the root layout): sets the page's language from the "lang"
 * cookie, which the root layout cannot read without leaving its static shell. The EN/FR toggle
 * updates it when the language changes.
 */
export const langScript = `try{document.documentElement.lang=/(?:^|;\\s*)lang=fr(?:;|$)/.test(document.cookie)?"fr":"en"}catch(x){}`;
