import { describe, expect, it } from "vitest";
import {
  dumpPages,
  duplicatesJmdict,
  parseWiktionaryPage,
  plainText,
  translationsOf,
} from "./wiktionary";

const ISHI = `=={{ja}}==
[[category:{{ja}}|いしのうえにもさんねん]]

===ことわざ===
[[Category:日本語_ことわざ|いしのうえにもさんねん]]
'''[[石]]の[[上]]にも[[三]][[年]]'''（いしのうえにもさんねん）
#（「石の上にじっと3年も座っていれば、石も暖まる」ということから）どんなに辛くても[[辛抱]]していれば、やがて、何らかの変化があって、[[好転]]の芽が出てくると言うこと。
#*この三年間の[[なりゆき|成行]]をみて、日本の民主化と人民的な[[自立]]が、どんなにはぐらかされてきているか。
====類義句====
*[[雨垂れ石を穿つ]]

===={{trans}}====
{{top}}
*{{en}}: {{t+|en|a stone sat on for three years grows warm}}, [[persistence pays]]
* {{fr}}: {{t|fr|la patience vient à bout de tout}}
{{bottom}}
`;

const ISOGABA = `=={{ja}}==
{{DEFAULTSORT:いそかはまわれ}}
===ことわざ===
{{おくりがな2|急|いそ|が|いそぐ}}ば{{おくりがな2|回|まわ|れ|まわる}}
#危なくて短い道よりも安全で長い道を通ったほうが速く着くということから、[[着実]]に進めることが結果としてうまくいくということ。
#*この教え方は、道も長いし。
#{{alt form|ja|急ぐならば回れ}}
`;

describe("parseWiktionaryPage", () => {
  it("reads the headword's reading, Japanese definitions and translations", () => {
    expect(parseWiktionaryPage("石の上にも三年", ISHI)).toEqual({
      title: "石の上にも三年",
      reading: "いしのうえにもさんねん",
      definitions: [
        "（「石の上にじっと3年も座っていれば、石も暖まる」ということから）どんなに辛くても辛抱していれば、やがて、何らかの変化があって、好転の芽が出てくると言うこと。",
      ],
      en: ["a stone sat on for three years grows warm", "persistence pays"],
      fr: ["la patience vient à bout de tout"],
    });
  });

  it("reads a reading built from okurigana templates and skips cross-references", () => {
    const entry = parseWiktionaryPage("急がば回れ", ISOGABA);
    expect(entry).toMatchObject({
      reading: "いそがばまわれ",
      definitions: [
        "危なくて短い道よりも安全で長い道を通ったほうが速く着くということから、着実に進めることが結果としてうまくいくということ。",
      ],
      en: [],
      fr: [],
    });
  });

  it("skips cross-references as definitions", () => {
    const page = "=={{ja}}==\n===慣用句===\n'''{{ふりがな|鼻|はな}}'''\n#「鼻が高い」を参照。\n";
    expect(parseWiktionaryPage("鼻", page)).toBeNull();
  });

  it("returns null for pages without an idiom section", () => {
    expect(parseWiktionaryPage("猫", "=={{ja}}==\n===名詞===\n# ねこ。\n")).toBeNull();
  });

  it("returns null when no reading can be found", () => {
    expect(
      parseWiktionaryPage("雨降って地固まる", "=={{ja}}==\n===ことわざ===\n# 雨が降ったあと。\n"),
    ).toBeNull();
  });
});

describe("plainText", () => {
  it("keeps the shown text of links, furigana and okurigana", () => {
    expect(
      plainText("[[急]]が{{ふりがな|武士|もののふ}}の{{おくりがな2|明|あ|るい|あかるい}}'''線'''"),
    ).toBe("急が武士の明るい線");
  });
});

describe("translationsOf", () => {
  it("collects English and French glosses from translation lines", () => {
    expect(
      translationsOf(
        "*{{en}}: {{t+|en|haste makes waste}}, [[make haste slowly]]\n* {{fr}}: {{t|fr|précipitation}}\n",
      ),
    ).toEqual({
      en: ["haste makes waste", "make haste slowly"],
      fr: ["précipitation"],
    });
  });
});

describe("dumpPages", () => {
  it("yields article pages with their title and text, decoding XML entities", async () => {
    const xml =
      `<mediawiki><page><title>急がば回れ</title><ns>0</ns><revision><text>a &lt; b</text></revision></page>` +
      `<page><title>Talk:x</title><ns>1</ns><revision><text>skip</text></revision></page></mediawiki>`;
    async function* chunks() {
      yield xml.slice(0, 40);
      yield xml.slice(40);
    }
    const pages: { title: string; text: string }[] = [];
    for await (const p of dumpPages(chunks())) pages.push(p);
    expect(pages).toEqual([{ title: "急がば回れ", text: "a < b" }]);
  });
});

describe("duplicatesJmdict", () => {
  const known = { kanji: new Set(["雨後の筍"]), kana: new Set(["いそがばまわれ"]) };

  it("matches a JMdict written form", () => {
    expect(duplicatesJmdict({ title: "雨後の筍", reading: "うごのたけのこ" }, known)).toBe(true);
  });

  it("matches a kana-only title by reading", () => {
    expect(duplicatesJmdict({ title: "いそがばまわれ", reading: "いそがばまわれ" }, known)).toBe(
      true,
    );
  });

  it("keeps other idioms", () => {
    expect(
      duplicatesJmdict({ title: "石の上にも三年", reading: "いしのうえにもさんねん" }, known),
    ).toBe(false);
  });
});
