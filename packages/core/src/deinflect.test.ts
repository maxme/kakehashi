import { describe, expect, it } from "vitest";
import { type Deinflection, deinflect, matchesPartOfSpeech } from "./deinflect";

/** Finds the candidate that a dictionary entry with these POS tags would accept. */
function resolve(input: string, dictionaryForm: string, pos: string[]): Deinflection | undefined {
  return deinflect(input).find(
    (d) => d.term === dictionaryForm && matchesPartOfSpeech(d.types, pos),
  );
}

describe("deinflect", () => {
  it.each([
    // ichidan
    ["食べなかった", "食べる", ["v1"], ["past", "negative"]],
    ["食べます", "食べる", ["v1"], ["polite"]],
    ["食べました", "食べる", ["v1"], ["past", "polite"]],
    ["食べている", "食べる", ["v1"], ["progressive", "te-form"]],
    ["食べてる", "食べる", ["v1"], ["progressive", "te-form"]],
    ["食べられる", "食べる", ["v1"], ["potential or passive"]],
    ["食べさせられた", "食べる", ["v1"], ["past", "potential or passive", "causative"]],
    ["食べたい", "食べる", ["v1"], ["desire"]],
    ["食べたくない", "食べる", ["v1"], ["negative", "desire"]],
    ["食べよう", "食べる", ["v1"], ["volitional"]],
    ["食べれば", "食べる", ["v1"], ["conditional"]],
    ["食べたら", "食べる", ["v1"], ["tara", "past"]],
    // godan
    ["書いた", "書く", ["v5k"], ["past"]],
    ["書かない", "書く", ["v5k"], ["negative"]],
    ["書きます", "書く", ["v5k"], ["polite"]],
    ["書ける", "書く", ["v5k"], ["potential"]],
    ["書かれた", "書く", ["v5k"], ["past", "passive"]],
    ["書こう", "書く", ["v5k"], ["volitional"]],
    ["泳いで", "泳ぐ", ["v5g"], ["te-form"]],
    ["話して", "話す", ["v5s"], ["te-form"]],
    ["待った", "待つ", ["v5t"], ["past"]],
    ["死んだ", "死ぬ", ["v5n"], ["past"]],
    ["飲んでしまった", "飲む", ["v5m"], ["past", "completion", "te-form"]],
    ["飲んじゃう", "飲む", ["v5m"], ["completion", "te-form"]],
    ["買わなかった", "買う", ["v5u"], ["past", "negative"]],
    ["帰りません", "帰る", ["v5r"], ["negative", "polite"]],
    ["行った", "行く", ["v5k-s"], ["past"]],
    ["いって", "いく", ["v5k-s"], ["te-form"]],
    // irregular
    ["来なかった", "来る", ["vk"], ["past", "negative"]],
    ["こない", "くる", ["vk"], ["negative"]],
    ["きました", "くる", ["vk"], ["past", "polite"]],
    ["した", "する", ["vs-i"], ["past"]],
    ["勉強しています", "勉強", ["n", "vs"], ["polite", "progressive", "te-form", "suru verb"]],
    // i-adjectives
    ["高くなかった", "高い", ["adj-i"], ["past", "negative"]],
    ["高かった", "高い", ["adj-i"], ["past"]],
    ["高くて", "高い", ["adj-i"], ["te-form"]],
    ["高く", "高い", ["adj-i"], ["adverbial"]],
    ["よくない", "よい", ["adj-ix"], ["negative"]],
  ])("%s → %s", (input, base, pos, reasons) => {
    expect(resolve(input, base, pos)?.reasons).toEqual(reasons);
  });

  it("returns the input itself first, matching any part of speech", () => {
    expect(deinflect("猫")[0]).toEqual({ term: "猫", types: null, reasons: [] });
  });

  it("rejects candidates whose type does not fit the entry", () => {
    // 書いた could deinflect to 書いる via the ichidan rule, but 書く is godan.
    expect(resolve("書いた", "書いる", ["v5k"])).toBeUndefined();
    expect(resolve("食べた", "食べる", ["v5r"])).toBeUndefined();
  });
});
