import type { Reason } from "@kakehashi/core";

/** Readable names for the most common JMdict part-of-speech and usage tags. */
const TAGS: Record<string, string> = {
  n: "Noun",
  "n-suf": "Noun suffix",
  "n-pref": "Noun prefix",
  "n-adv": "Adverbial noun",
  "n-t": "Temporal noun",
  pn: "Pronoun",
  "adj-i": "I-adjective",
  "adj-ix": "I-adjective (いい/よい)",
  "adj-na": "Na-adjective",
  "adj-no": "No-adjective",
  "adj-pn": "Pre-noun adjectival",
  "adj-t": "Taru-adjective",
  "adj-f": "Prenominal",
  adv: "Adverb",
  "adv-to": "Adverb (と)",
  aux: "Auxiliary",
  "aux-v": "Auxiliary verb",
  "aux-adj": "Auxiliary adjective",
  conj: "Conjunction",
  cop: "Copula",
  ctr: "Counter",
  exp: "Expression",
  int: "Interjection",
  num: "Numeric",
  pref: "Prefix",
  prt: "Particle",
  suf: "Suffix",
  v1: "Ichidan verb",
  "v1-s": "Ichidan verb (くれる)",
  v5aru: "Godan verb (-aru)",
  v5b: "Godan verb (ぶ)",
  v5g: "Godan verb (ぐ)",
  v5k: "Godan verb (く)",
  "v5k-s": "Godan verb (行く)",
  v5m: "Godan verb (む)",
  v5n: "Godan verb (ぬ)",
  v5r: "Godan verb (る)",
  "v5r-i": "Godan verb (る, irregular)",
  v5s: "Godan verb (す)",
  v5t: "Godan verb (つ)",
  v5u: "Godan verb (う)",
  "v5u-s": "Godan verb (う, special)",
  vk: "Kuru verb",
  vs: "Suru verb",
  "vs-i": "Suru verb",
  "vs-s": "Suru verb (special)",
  vz: "Zuru verb",
  vt: "Transitive",
  vi: "Intransitive",
  uk: "Usually kana",
  abbr: "Abbreviation",
  col: "Colloquial",
  hon: "Honorific",
  hum: "Humble",
  pol: "Polite",
  fam: "Familiar",
  chn: "Children's language",
  sl: "Slang",
  vulg: "Vulgar",
  arch: "Archaic",
  obs: "Obsolete",
  dated: "Dated",
  rare: "Rare",
  id: "Idiom",
  yoji: "Four-character idiom",
  on_mim: "Onomatopoeia",
  derog: "Derogatory",
  joc: "Jocular",
  fem: "Feminine",
  male: "Masculine",
  ateji: "Ateji",
  iK: "Irregular kanji",
  rK: "Rare kanji",
  oK: "Outdated kanji",
  sK: "Search-only",
};

export const tagLabel = (tag: string) => TAGS[tag] ?? tag;

const REASONS: Record<Reason, string> = {
  negative: "negative",
  past: "past",
  "te-form": "te-form",
  polite: "polite",
  desire: "want to",
  potential: "potential",
  passive: "passive",
  causative: "causative",
  "potential or passive": "potential / passive",
  volitional: "volitional",
  imperative: "imperative",
  conditional: "conditional (ば)",
  tara: "conditional (たら)",
  tari: "listing (たり)",
  zu: "without (ず)",
  adverbial: "adverbial",
  noun: "noun (さ)",
  progressive: "progressive",
  completion: "completion (しまう)",
  "suru verb": "する",
};

/** Inflections in reading order: 食べなかった → "negative · past". */
export const reasonsLabel = (reasons: Reason[]) =>
  [...reasons]
    .reverse()
    .map((r) => REASONS[r])
    .join(" · ");

/** JMdict rank ≤ 100 means the word is in one of the common-word lists. */
export const isCommon = (rank: number) => rank <= 100;

/** Short model name: "lmstudio-community/Qwen3.5-9B-MLX-8bit" → "Qwen3.5-9B". */
export const modelLabel = (model: string) =>
  (model.split("/").pop() ?? model)
    .replace(/:.*$/, "")
    .replace(/[-_](mlx|gguf|\d+bit|q\d\w*).*$/i, "");
