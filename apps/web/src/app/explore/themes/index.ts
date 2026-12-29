import { chapters, copy, pages, words } from "../slang/argot-data";
import { theme as counters } from "./counters";
import { theme as greetings } from "./greetings";
import { theme as kansaidialect } from "./kansai-dialect";
import { theme as keigo } from "./keigo";
import { theme as kokuji } from "./kokuji";
import { theme as onomatopoeia } from "./onomatopoeia";
import { theme as proverbs } from "./proverbs";
import { theme as restaurant } from "./restaurant";
import { theme as travel } from "./travel";
import type { Theme } from "./types";
import { theme as untranslatable } from "./untranslatable";
import { theme as waseieigo } from "./wasei-eigo";
import { theme as yojijukugo } from "./yojijukugo";

const slang: Theme = {
  slug: "slang",
  heading: "俗語",
  title: { fr: copy.fr.themeTitle, en: copy.en.themeTitle },
  description: { fr: copy.fr.themeDescription, en: copy.en.themeDescription },
  intro: { fr: copy.fr.intro, en: copy.en.intro },
  chapters,
  pages,
  words,
};

/** Every theme of the Explorer section, in the order of its index. */
export const themes: readonly Theme[] = [
  slang,
  greetings,
  restaurant,
  travel,
  onomatopoeia,
  waseieigo,
  proverbs,
  yojijukugo,
  kansaidialect,
  untranslatable,
  counters,
  keigo,
  kokuji,
];

export function getTheme(slug: string): Theme | undefined {
  return themes.find((t) => t.slug === slug);
}
