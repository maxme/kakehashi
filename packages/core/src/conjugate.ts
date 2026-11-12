/**
 * Conjugation tables for verbs, written in kana from the dictionary form's reading. The godan
 * endings come from the table used by deinflection (deinflect.ts), so both stay in step.
 */
import { GODAN } from "./deinflect";

export interface ConjugatedForm {
  label: string;
  form: string;
}

interface Forms {
  polite: string;
  negative: string;
  past: string;
  te: string;
  potential: string;
  passive: string;
  causative: string;
  volitional: string;
  imperative: string;
  conditional: string;
}

type VerbClass = "godan" | "ichidan" | "suru" | "kuru";

function verbClass(partsOfSpeech: string[]): VerbClass | null {
  for (const pos of partsOfSpeech) {
    if (pos === "v1" || pos === "v1-s") return "ichidan";
    if (pos === "vk") return "kuru";
    if (pos === "vs-i" || pos === "vs-s") return "suru";
    if (pos.startsWith("v5")) return "godan";
  }
  return null;
}

function godanForms(reading: string): Forms | null {
  const row = GODAN.find(([u]) => reading.endsWith(u));
  if (!row) return null;
  const [, a, i, e, o, teEnding] = row;
  const stem = reading.slice(0, -1);
  // 行く keeps its i-sound in the te and ta forms: いって, いった.
  const te = /[いゆ]く$/.test(reading) ? "って" : teEnding;
  return {
    polite: `${stem}${i}ます`,
    negative: `${stem}${a}ない`,
    past: `${stem}${te.slice(0, -1)}${te.endsWith("で") ? "だ" : "た"}`,
    te: `${stem}${te}`,
    potential: `${stem}${e}る`,
    passive: `${stem}${a}れる`,
    causative: `${stem}${a}せる`,
    volitional: `${stem}${o}う`,
    imperative: `${stem}${e}`,
    conditional: `${stem}${e}ば`,
  };
}

function ichidanForms(reading: string): Forms | null {
  if (!reading.endsWith("る")) return null;
  const stem = reading.slice(0, -1);
  return {
    polite: `${stem}ます`,
    negative: `${stem}ない`,
    past: `${stem}た`,
    te: `${stem}て`,
    potential: `${stem}られる`,
    passive: `${stem}られる`,
    causative: `${stem}させる`,
    volitional: `${stem}よう`,
    imperative: `${stem}ろ`,
    conditional: `${stem}れば`,
  };
}

/** する, and noun + する compounds such as 勉強する (prefix: 勉強). */
function suruForms(prefix: string): Forms {
  return {
    polite: `${prefix}します`,
    negative: `${prefix}しない`,
    past: `${prefix}した`,
    te: `${prefix}して`,
    potential: `${prefix}できる`,
    passive: `${prefix}される`,
    causative: `${prefix}させる`,
    volitional: `${prefix}しよう`,
    imperative: `${prefix}しろ`,
    conditional: `${prefix}すれば`,
  };
}

/** 来る, with any prefix (持ってくる: prefix 持って). */
function kuruForms(prefix: string): Forms {
  return {
    polite: `${prefix}きます`,
    negative: `${prefix}こない`,
    past: `${prefix}きた`,
    te: `${prefix}きて`,
    potential: `${prefix}こられる`,
    passive: `${prefix}こられる`,
    causative: `${prefix}こさせる`,
    volitional: `${prefix}こよう`,
    imperative: `${prefix}こい`,
    conditional: `${prefix}くれば`,
  };
}

/**
 * The common inflections of a verb, or null when the entry is not a verb (or its reading does
 * not fit its verb class). `reading` is the dictionary form in kana.
 */
export function conjugationTable(
  reading: string,
  partsOfSpeech: string[],
): ConjugatedForm[] | null {
  const kind = verbClass(partsOfSpeech);
  let forms: Forms | null = null;
  if (kind === "godan") forms = godanForms(reading);
  else if (kind === "ichidan") forms = ichidanForms(reading);
  else if (kind === "suru" && reading.endsWith("する")) forms = suruForms(reading.slice(0, -2));
  else if (kind === "kuru" && reading.endsWith("くる")) forms = kuruForms(reading.slice(0, -2));
  if (!forms) return null;

  return [
    { label: "Dictionary form", form: reading },
    { label: "Polite", form: forms.polite },
    { label: "Negative", form: forms.negative },
    { label: "Past", form: forms.past },
    { label: "Past negative", form: `${forms.negative.slice(0, -2)}なかった` },
    { label: "Te-form", form: forms.te },
    { label: "Potential", form: forms.potential },
    { label: "Passive", form: forms.passive },
    { label: "Causative", form: forms.causative },
    { label: "Volitional", form: forms.volitional },
    { label: "Imperative", form: forms.imperative },
    { label: "Conditional", form: forms.conditional },
  ];
}
