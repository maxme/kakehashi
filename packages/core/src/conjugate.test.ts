import { describe, expect, it } from "vitest";
import { type ConjugatedForm, conjugationTable } from "./conjugate";

const form = (table: ConjugatedForm[] | null, label: string) =>
  table?.find((f) => f.label === label)?.form;

describe("conjugationTable", () => {
  it("conjugates ichidan verbs", () => {
    const t = conjugationTable("たべる", ["v1"]);
    expect(form(t, "Dictionary form")).toBe("たべる");
    expect(form(t, "Polite")).toBe("たべます");
    expect(form(t, "Past")).toBe("たべた");
    expect(form(t, "Past negative")).toBe("たべなかった");
    expect(form(t, "Te-form")).toBe("たべて");
    expect(form(t, "Potential")).toBe("たべられる");
    expect(form(t, "Imperative")).toBe("たべろ");
  });

  it("conjugates godan verbs by their ending", () => {
    const t = conjugationTable("かく", ["v5k"]);
    expect(form(t, "Polite")).toBe("かきます");
    expect(form(t, "Negative")).toBe("かかない");
    expect(form(t, "Past")).toBe("かいた");
    expect(form(t, "Te-form")).toBe("かいて");
    expect(form(t, "Potential")).toBe("かける");
    expect(form(t, "Passive")).toBe("かかれる");
    expect(form(t, "Causative")).toBe("かかせる");
    expect(form(t, "Volitional")).toBe("かこう");
    expect(form(t, "Imperative")).toBe("かけ");
    expect(form(t, "Conditional")).toBe("かけば");
  });

  it("uses the っ, ん and い forms of godan endings", () => {
    expect(form(conjugationTable("かう", ["v5u"]), "Past")).toBe("かった");
    expect(form(conjugationTable("しぬ", ["v5n"]), "Past")).toBe("しんだ");
    expect(form(conjugationTable("よむ", ["v5m"]), "Te-form")).toBe("よんで");
    expect(form(conjugationTable("いそぐ", ["v5g"]), "Te-form")).toBe("いそいで");
  });

  it("keeps the i-sound of 行く in the te and ta forms", () => {
    const t = conjugationTable("いく", ["v5k-s"]);
    expect(form(t, "Te-form")).toBe("いって");
    expect(form(t, "Past")).toBe("いった");
    expect(form(t, "Polite")).toBe("いきます");
  });

  it("conjugates する and noun + する compounds", () => {
    expect(form(conjugationTable("する", ["vs-i"]), "Polite")).toBe("します");
    const compound = conjugationTable("べんきょうする", ["vs-i"]);
    expect(form(compound, "Te-form")).toBe("べんきょうして");
    expect(form(compound, "Potential")).toBe("べんきょうできる");
  });

  it("conjugates 来る", () => {
    const t = conjugationTable("くる", ["vk"]);
    expect(form(t, "Polite")).toBe("きます");
    expect(form(t, "Negative")).toBe("こない");
    expect(form(t, "Potential")).toBe("こられる");
  });

  it("returns nothing for words that are not verbs", () => {
    expect(conjugationTable("ねこ", ["n"])).toBeNull();
    expect(conjugationTable("たかい", ["adj-i"])).toBeNull();
  });
});
