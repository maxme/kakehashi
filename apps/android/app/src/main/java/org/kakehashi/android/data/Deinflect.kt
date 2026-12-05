package org.kakehashi.android.data

/**
 * Rule-based deinflection, the same rules as packages/core/src/deinflect.ts (the web): a typed form such as
 * おちた (ochita) or 食べなかった is reduced step by step to the dictionary forms it may come from, and each
 * candidate is then checked against the word's part of speech. Keep the two in step.
 */
data class Deinflection(val term: String, val types: List<String>?, val reasons: List<String>)

object Deinflect {
    private class Rule(val from: String, val to: String, val inTypes: List<String>, val out: List<String>, val reason: String)

    private val GODAN = listOf(
        listOf("う", "わ", "い", "え", "お", "って"),
        listOf("く", "か", "き", "け", "こ", "いて"),
        listOf("ぐ", "が", "ぎ", "げ", "ご", "いで"),
        listOf("す", "さ", "し", "せ", "そ", "して"),
        listOf("つ", "た", "ち", "て", "と", "って"),
        listOf("ぬ", "な", "に", "ね", "の", "んで"),
        listOf("ぶ", "ば", "び", "べ", "ぼ", "んで"),
        listOf("む", "ま", "み", "め", "も", "んで"),
        listOf("る", "ら", "り", "れ", "ろ", "って"),
    )

    private val rules: List<Rule> = buildList {
        fun rule(from: String, to: String, inTypes: List<String>, out: List<String>, reason: String) =
            add(Rule(from, to, inTypes, out, reason))

        // Godan verbs, from each ending's kana row.
        for (row in GODAN) {
            val u = row[0]; val a = row[1]; val i = row[2]; val e = row[3]; val o = row[4]; val te = row[5]
            val ta = te.dropLast(1) + if (te.endsWith("で")) "だ" else "た"
            rule("${a}ない", u, listOf("adj-i"), listOf("v5"), "negative")
            rule("${a}ず", u, emptyList(), listOf("v5"), "zu")
            rule(te, u, listOf("te"), listOf("v5"), "te-form")
            rule(ta, u, listOf("ta"), listOf("v5"), "past")
            rule("${i}ます", u, listOf("masu"), listOf("v5"), "polite")
            rule("${i}たい", u, listOf("adj-i"), listOf("v5"), "desire")
            rule("${e}る", u, listOf("v1"), listOf("v5"), "potential")
            rule("${a}れる", u, listOf("v1"), listOf("v5"), "passive")
            rule("${a}せる", u, listOf("v1"), listOf("v5"), "causative")
            rule("${o}う", u, emptyList(), listOf("v5"), "volitional")
            rule(e, u, emptyList(), listOf("v5"), "imperative")
            rule("${e}ば", u, emptyList(), listOf("v5"), "conditional")
        }
        // 行く is irregular in the te and ta forms.
        for ((stem, base) in listOf("行" to "行く", "い" to "いく")) {
            rule("${stem}って", base, listOf("te"), listOf("v5"), "te-form")
            rule("${stem}った", base, listOf("ta"), listOf("v5"), "past")
        }

        // Ichidan verbs (also 来る written in kanji).
        val v1 = listOf("v1", "vk")
        rule("ない", "る", listOf("adj-i"), v1, "negative")
        rule("ず", "る", emptyList(), v1, "zu")
        rule("て", "る", listOf("te"), v1, "te-form")
        rule("た", "る", listOf("ta"), v1, "past")
        rule("ます", "る", listOf("masu"), v1, "polite")
        rule("たい", "る", listOf("adj-i"), v1, "desire")
        rule("られる", "る", listOf("v1"), v1, "potential or passive")
        rule("させる", "る", listOf("v1"), v1, "causative")
        rule("よう", "る", emptyList(), v1, "volitional")
        rule("ろ", "る", emptyList(), v1, "imperative")
        rule("よ", "る", emptyList(), v1, "imperative")
        rule("れば", "る", emptyList(), v1, "conditional")

        // 来る in kana.
        rule("こない", "くる", listOf("adj-i"), listOf("vk"), "negative")
        rule("きて", "くる", listOf("te"), listOf("vk"), "te-form")
        rule("きた", "くる", listOf("ta"), listOf("vk"), "past")
        rule("きます", "くる", listOf("masu"), listOf("vk"), "polite")
        rule("きたい", "くる", listOf("adj-i"), listOf("vk"), "desire")
        rule("こられる", "くる", listOf("v1"), listOf("vk"), "potential or passive")
        rule("こさせる", "くる", listOf("v1"), listOf("vk"), "causative")
        rule("こよう", "くる", emptyList(), listOf("vk"), "volitional")
        rule("こい", "くる", emptyList(), listOf("vk"), "imperative")
        rule("くれば", "くる", emptyList(), listOf("vk"), "conditional")

        // する
        rule("しない", "する", listOf("adj-i"), listOf("vs"), "negative")
        rule("せず", "する", emptyList(), listOf("vs"), "zu")
        rule("して", "する", listOf("te"), listOf("vs"), "te-form")
        rule("した", "する", listOf("ta"), listOf("vs"), "past")
        rule("します", "する", listOf("masu"), listOf("vs"), "polite")
        rule("したい", "する", listOf("adj-i"), listOf("vs"), "desire")
        rule("できる", "する", listOf("v1"), listOf("vs"), "potential")
        rule("される", "する", listOf("v1"), listOf("vs"), "passive")
        rule("させる", "する", listOf("v1"), listOf("vs"), "causative")
        rule("しよう", "する", emptyList(), listOf("vs"), "volitional")
        rule("しろ", "する", emptyList(), listOf("vs"), "imperative")
        rule("すれば", "する", emptyList(), listOf("vs"), "conditional")
        rule("する", "", listOf("vs"), listOf("vs-n"), "suru verb")

        // い-adjectives.
        rule("くない", "い", listOf("adj-i"), listOf("adj-i"), "negative")
        rule("かった", "い", listOf("ta"), listOf("adj-i"), "past")
        rule("くて", "い", listOf("te"), listOf("adj-i"), "te-form")
        rule("く", "い", emptyList(), listOf("adj-i"), "adverbial")
        rule("ければ", "い", emptyList(), listOf("adj-i"), "conditional")
        rule("さ", "い", emptyList(), listOf("adj-i"), "noun")

        // Forms built on other forms.
        rule("ました", "ます", listOf("ta"), listOf("masu"), "past")
        rule("ません", "ます", emptyList(), listOf("masu"), "negative")
        rule("ませんでした", "ます", emptyList(), listOf("masu"), "negative")
        rule("ましょう", "ます", emptyList(), listOf("masu"), "volitional")
        rule("たら", "た", emptyList(), listOf("ta"), "tara")
        rule("だら", "だ", emptyList(), listOf("ta"), "tara")
        rule("たり", "た", emptyList(), listOf("ta"), "tari")
        rule("だり", "だ", emptyList(), listOf("ta"), "tari")
        for (te in listOf("て", "で")) {
            rule("${te}いる", te, listOf("v1"), listOf("te"), "progressive")
            rule("${te}る", te, listOf("v1"), listOf("te"), "progressive")
            rule("${te}しまう", te, listOf("v5"), listOf("te"), "completion")
        }
        rule("ちゃう", "て", listOf("v5"), listOf("te"), "completion")
        rule("じゃう", "で", listOf("v5"), listOf("te"), "completion")
    }

    private const val MAX_DEPTH = 10

    /** All possible dictionary forms of `input`, the input itself first. */
    fun deinflect(input: String): List<Deinflection> {
        val results = mutableListOf(Deinflection(input, null, emptyList()))
        val seen = hashSetOf("$input|*")
        var i = 0
        while (i < results.size) {
            val current = results[i++]
            if (current.reasons.size >= MAX_DEPTH) continue
            for (rule in rules) {
                if (!current.term.endsWith(rule.from)) continue
                val types = current.types
                if (types != null && rule.inTypes.none { it in types }) continue
                val term = current.term.dropLast(rule.from.length) + rule.to
                if (term.isEmpty()) continue
                if (!seen.add("$term|${rule.out.joinToString(",")}")) continue
                results += Deinflection(term, rule.out, current.reasons + rule.reason)
            }
        }
        return results
    }

    /** Whether a candidate's word types fit a word's part-of-speech tags (JMdict's). */
    fun matchesPartOfSpeech(types: List<String>?, partsOfSpeech: List<String>): Boolean {
        if (types == null) return true
        return types.any { type ->
            partsOfSpeech.any { pos ->
                when (type) {
                    "v1" -> pos == "v1" || pos == "v1-s"
                    "v5" -> pos.startsWith("v5")
                    "vk" -> pos == "vk"
                    "vs" -> pos == "vs-i" || pos == "vs-s"
                    "vs-n" -> pos == "vs"
                    "adj-i" -> pos == "adj-i" || pos == "adj-ix"
                    else -> false
                }
            }
        }
    }
}
