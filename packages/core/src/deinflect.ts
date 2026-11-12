/**
 * Rule-based deinflection (same approach as Yomitan): repeatedly strip known inflection
 * suffixes, tracking the word type each step produces. Candidates are then validated
 * against the dictionary entry's part-of-speech tags with `matchesPartOfSpeech`.
 */

/** Dictionary word types plus intermediate forms used to chain rules. */
export type WordType =
  | "v1" // ichidan verb
  | "v5" // godan verb
  | "vk" // 来る
  | "vs" // する verbs (する itself, or noun + する)
  | "vs-n" // noun that takes する (JMdict "vs")
  | "adj-i"
  | "te" // て/で form
  | "ta" // た/だ form
  | "masu"; // polite ます form

export type Reason =
  | "negative"
  | "past"
  | "te-form"
  | "polite"
  | "desire"
  | "potential"
  | "passive"
  | "causative"
  | "potential or passive"
  | "volitional"
  | "imperative"
  | "conditional"
  | "tara"
  | "tari"
  | "zu"
  | "adverbial"
  | "noun"
  | "progressive"
  | "completion"
  | "suru verb";

export interface Deinflection {
  term: string;
  /** null for the original input, which can match any part of speech. */
  types: WordType[] | null;
  /** Inflections that were removed, outermost first (e.g. 食べなかった → ["past", "negative"]). */
  reasons: Reason[];
}

interface Rule {
  from: string;
  to: string;
  /** Type the inflected form must have; empty means "only on a form nothing else produces". */
  in: WordType[];
  out: WordType[];
  reason: Reason;
}

const rules: Rule[] = [];
const add = (from: string, to: string, inTypes: WordType[], out: WordType[], reason: Reason) =>
  rules.push({ from, to, in: inTypes, out, reason });

// ---- Godan verbs: generated from each ending's kana row. ----
export const GODAN: [u: string, a: string, i: string, e: string, o: string, te: string][] = [
  ["う", "わ", "い", "え", "お", "って"],
  ["く", "か", "き", "け", "こ", "いて"],
  ["ぐ", "が", "ぎ", "げ", "ご", "いで"],
  ["す", "さ", "し", "せ", "そ", "して"],
  ["つ", "た", "ち", "て", "と", "って"],
  ["ぬ", "な", "に", "ね", "の", "んで"],
  ["ぶ", "ば", "び", "べ", "ぼ", "んで"],
  ["む", "ま", "み", "め", "も", "んで"],
  ["る", "ら", "り", "れ", "ろ", "って"],
];
for (const [u, a, i, e, o, te] of GODAN) {
  const ta = te.slice(0, -1) + (te.endsWith("で") ? "だ" : "た");
  add(`${a}ない`, u, ["adj-i"], ["v5"], "negative");
  add(`${a}ず`, u, [], ["v5"], "zu");
  add(te, u, ["te"], ["v5"], "te-form");
  add(ta, u, ["ta"], ["v5"], "past");
  add(`${i}ます`, u, ["masu"], ["v5"], "polite");
  add(`${i}たい`, u, ["adj-i"], ["v5"], "desire");
  add(`${e}る`, u, ["v1"], ["v5"], "potential");
  add(`${a}れる`, u, ["v1"], ["v5"], "passive");
  add(`${a}せる`, u, ["v1"], ["v5"], "causative");
  add(`${o}う`, u, [], ["v5"], "volitional");
  add(e, u, [], ["v5"], "imperative");
  add(`${e}ば`, u, [], ["v5"], "conditional");
}
// 行く is irregular in the te/ta form.
for (const [stem, base] of [
  ["行", "行く"],
  ["い", "いく"],
] as const) {
  add(`${stem}って`, base, ["te"], ["v5"], "te-form");
  add(`${stem}った`, base, ["ta"], ["v5"], "past");
}

// ---- Ichidan verbs (also covers 来る written in kanji). ----
const V1: WordType[] = ["v1", "vk"];
add("ない", "る", ["adj-i"], V1, "negative");
add("ず", "る", [], V1, "zu");
add("て", "る", ["te"], V1, "te-form");
add("た", "る", ["ta"], V1, "past");
add("ます", "る", ["masu"], V1, "polite");
add("たい", "る", ["adj-i"], V1, "desire");
add("られる", "る", ["v1"], V1, "potential or passive");
add("させる", "る", ["v1"], V1, "causative");
add("よう", "る", [], V1, "volitional");
add("ろ", "る", [], V1, "imperative");
add("よ", "る", [], V1, "imperative");
add("れば", "る", [], V1, "conditional");

// ---- 来る in kana. ----
add("こない", "くる", ["adj-i"], ["vk"], "negative");
add("きて", "くる", ["te"], ["vk"], "te-form");
add("きた", "くる", ["ta"], ["vk"], "past");
add("きます", "くる", ["masu"], ["vk"], "polite");
add("きたい", "くる", ["adj-i"], ["vk"], "desire");
add("こられる", "くる", ["v1"], ["vk"], "potential or passive");
add("こさせる", "くる", ["v1"], ["vk"], "causative");
add("こよう", "くる", [], ["vk"], "volitional");
add("こい", "くる", [], ["vk"], "imperative");
add("くれば", "くる", [], ["vk"], "conditional");

// ---- する ----
add("しない", "する", ["adj-i"], ["vs"], "negative");
add("せず", "する", [], ["vs"], "zu");
add("して", "する", ["te"], ["vs"], "te-form");
add("した", "する", ["ta"], ["vs"], "past");
add("します", "する", ["masu"], ["vs"], "polite");
add("したい", "する", ["adj-i"], ["vs"], "desire");
add("できる", "する", ["v1"], ["vs"], "potential");
add("される", "する", ["v1"], ["vs"], "passive");
add("させる", "する", ["v1"], ["vs"], "causative");
add("しよう", "する", [], ["vs"], "volitional");
add("しろ", "する", [], ["vs"], "imperative");
add("すれば", "する", [], ["vs"], "conditional");
add("する", "", ["vs"], ["vs-n"], "suru verb");

// ---- い-adjectives. ----
add("くない", "い", ["adj-i"], ["adj-i"], "negative");
add("かった", "い", ["ta"], ["adj-i"], "past");
add("くて", "い", ["te"], ["adj-i"], "te-form");
add("く", "い", [], ["adj-i"], "adverbial");
add("ければ", "い", [], ["adj-i"], "conditional");
add("さ", "い", [], ["adj-i"], "noun");

// ---- Forms built on top of other forms. ----
add("ました", "ます", ["ta"], ["masu"], "past");
add("ません", "ます", [], ["masu"], "negative");
add("ませんでした", "ます", [], ["masu"], "negative");
add("ましょう", "ます", [], ["masu"], "volitional");
add("たら", "た", [], ["ta"], "tara");
add("だら", "だ", [], ["ta"], "tara");
add("たり", "た", [], ["ta"], "tari");
add("だり", "だ", [], ["ta"], "tari");
for (const te of ["て", "で"]) {
  add(`${te}いる`, te, ["v1"], ["te"], "progressive");
  add(`${te}る`, te, ["v1"], ["te"], "progressive");
  add(`${te}しまう`, te, ["v5"], ["te"], "completion");
}
add("ちゃう", "て", ["v5"], ["te"], "completion");
add("じゃう", "で", ["v5"], ["te"], "completion");

const MAX_DEPTH = 10;

/** All possible dictionary forms of `input`, including `input` itself first. */
export function deinflect(input: string): Deinflection[] {
  const results: Deinflection[] = [{ term: input, types: null, reasons: [] }];
  const seen = new Set<string>([`${input}|*`]);

  for (let i = 0; i < results.length; i++) {
    const current = results[i] as Deinflection;
    if (current.reasons.length >= MAX_DEPTH) continue;

    for (const rule of rules) {
      if (!current.term.endsWith(rule.from)) continue;
      if (current.types !== null && !rule.in.some((t) => current.types?.includes(t))) continue;

      const term = current.term.slice(0, current.term.length - rule.from.length) + rule.to;
      if (!term) continue;
      const key = `${term}|${rule.out.join(",")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({ term, types: rule.out, reasons: [...current.reasons, rule.reason] });
    }
  }
  return results;
}

/** Whether a deinflected candidate is compatible with a JMdict entry's part-of-speech tags. */
export function matchesPartOfSpeech(types: WordType[] | null, partsOfSpeech: string[]): boolean {
  if (types === null) return true;
  return types.some((type) =>
    partsOfSpeech.some((pos) => {
      switch (type) {
        case "v1":
          return pos === "v1" || pos === "v1-s";
        case "v5":
          return pos.startsWith("v5");
        case "vk":
          return pos === "vk";
        case "vs":
          return pos === "vs-i" || pos === "vs-s";
        case "vs-n":
          return pos === "vs";
        case "adj-i":
          return pos === "adj-i" || pos === "adj-ix";
        default:
          return false;
      }
    }),
  );
}
