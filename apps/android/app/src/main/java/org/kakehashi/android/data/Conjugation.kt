package org.kakehashi.android.data

/**
 * One inflected form: its label (the same keys as the web app), its kana form and, when the word
 * has kanji, the form as it is written (食べます).
 */
data class ConjugatedForm(val label: String, val form: String, val written: String? = null)

/**
 * Conjugation tables for verbs, in kana from the dictionary form's reading, computed on the phone.
 * Mirrors packages/core/src/conjugate.ts: keep the two in step.
 */
object Conjugation {
    /** A godan ending with its vowel row (a, i, e, o) and its te-form ending. */
    private data class Godan(val u: String, val a: String, val i: String, val e: String, val o: String, val te: String)

    private val GODAN = listOf(
        Godan("う", "わ", "い", "え", "お", "って"),
        Godan("く", "か", "き", "け", "こ", "いて"),
        Godan("ぐ", "が", "ぎ", "げ", "ご", "いで"),
        Godan("す", "さ", "し", "せ", "そ", "して"),
        Godan("つ", "た", "ち", "て", "と", "って"),
        Godan("ぬ", "な", "に", "ね", "の", "んで"),
        Godan("ぶ", "ば", "び", "べ", "ぼ", "んで"),
        Godan("む", "ま", "み", "め", "も", "んで"),
        Godan("る", "ら", "り", "れ", "ろ", "って"),
    )

    private class Forms(
        val polite: String,
        val negative: String,
        val past: String,
        val te: String,
        val potential: String,
        val passive: String,
        val causative: String,
        val volitional: String,
        val imperative: String,
        val conditional: String,
    )

    private enum class VerbClass { GODAN, ICHIDAN, SURU, KURU }

    private fun verbClass(partsOfSpeech: List<String>): VerbClass? {
        for (pos in partsOfSpeech) {
            when {
                pos == "v1" || pos == "v1-s" -> return VerbClass.ICHIDAN
                pos == "vk" -> return VerbClass.KURU
                pos == "vs-i" || pos == "vs-s" -> return VerbClass.SURU
                pos.startsWith("v5") -> return VerbClass.GODAN
            }
        }
        return null
    }

    private fun godanForms(reading: String): Forms? {
        val row = GODAN.firstOrNull { reading.endsWith(it.u) } ?: return null
        val stem = reading.dropLast(1)
        // 行く keeps its i-sound in the te and ta forms: いって, いった.
        val te = if (reading.endsWith("いく") || reading.endsWith("ゆく")) "って" else row.te
        return Forms(
            polite = "$stem${row.i}ます",
            negative = "$stem${row.a}ない",
            past = "$stem${te.dropLast(1)}${if (te.endsWith("で")) "だ" else "た"}",
            te = "$stem$te",
            potential = "$stem${row.e}る",
            passive = "$stem${row.a}れる",
            causative = "$stem${row.a}せる",
            volitional = "$stem${row.o}う",
            imperative = "$stem${row.e}",
            conditional = "$stem${row.e}ば",
        )
    }

    private fun ichidanForms(reading: String): Forms? {
        if (!reading.endsWith("る")) return null
        val stem = reading.dropLast(1)
        return Forms(
            polite = "${stem}ます",
            negative = "${stem}ない",
            past = "${stem}た",
            te = "${stem}て",
            potential = "${stem}られる",
            passive = "${stem}られる",
            causative = "${stem}させる",
            volitional = "${stem}よう",
            imperative = "${stem}ろ",
            conditional = "${stem}れば",
        )
    }

    /** する, and noun + する compounds such as 勉強する (prefix: 勉強). */
    private fun suruForms(prefix: String) = Forms(
        polite = "${prefix}します",
        negative = "${prefix}しない",
        past = "${prefix}した",
        te = "${prefix}して",
        potential = "${prefix}できる",
        passive = "${prefix}される",
        causative = "${prefix}させる",
        volitional = "${prefix}しよう",
        imperative = "${prefix}しろ",
        conditional = "${prefix}すれば",
    )

    /** 来る, with any prefix (持ってくる: prefix 持って). */
    private fun kuruForms(prefix: String) = Forms(
        polite = "${prefix}きます",
        negative = "${prefix}こない",
        past = "${prefix}きた",
        te = "${prefix}きて",
        potential = "${prefix}こられる",
        passive = "${prefix}こられる",
        causative = "${prefix}こさせる",
        volitional = "${prefix}こよう",
        imperative = "${prefix}こい",
        conditional = "${prefix}くれば",
    )

    private fun codePoints(text: String): List<String> =
        text.codePoints().toArray().map { String(Character.toChars(it)) }

    /**
     * A kana form written with the kanji of the dictionary form: たべます, read たべる and written
     * 食べる, gives 食べます. The kana the reading and the written form end with (べる) are the part
     * that inflects; what comes before is swapped (た → 食). Null when the word has no kanji, or
     * when the form does not start like the reading (来る: くる but きます).
     */
    private fun withKanji(form: String, reading: String, written: String): String? {
        val r = codePoints(reading)
        val w = codePoints(written)
        var shared = 0
        while (shared < r.size && shared < w.size && r[r.size - 1 - shared] == w[w.size - 1 - shared]) {
            shared++
        }
        if (shared == 0 || shared == w.size) return null
        val kana = r.subList(0, r.size - shared).joinToString("")
        val kanji = w.subList(0, w.size - shared).joinToString("")
        return if (form.startsWith(kana)) kanji + form.substring(kana.length) else null
    }

    /**
     * The common inflections of a verb, or null when the entry is not a verb (or its reading does
     * not fit its verb class). [reading] is the dictionary form in kana; [written] is the same form
     * with its kanji (食べる), to also give each inflection as it is written.
     */
    fun table(reading: String, partsOfSpeech: List<String>, written: String? = null): List<ConjugatedForm>? {
        val forms = when (verbClass(partsOfSpeech)) {
            VerbClass.GODAN -> godanForms(reading)
            VerbClass.ICHIDAN -> ichidanForms(reading)
            VerbClass.SURU -> if (reading.endsWith("する")) suruForms(reading.dropLast(2)) else null
            VerbClass.KURU -> if (reading.endsWith("くる")) kuruForms(reading.dropLast(2)) else null
            null -> null
        } ?: return null

        val table = listOf(
            "Dictionary form" to reading,
            "Polite" to forms.polite,
            "Negative" to forms.negative,
            "Past" to forms.past,
            "Past negative" to "${forms.negative.dropLast(2)}なかった",
            "Te-form" to forms.te,
            "Potential" to forms.potential,
            "Passive" to forms.passive,
            "Causative" to forms.causative,
            "Volitional" to forms.volitional,
            "Imperative" to forms.imperative,
            "Conditional" to forms.conditional,
        ).map { (label, form) -> ConjugatedForm(label, form) }
        if (written == null) return table
        return table.map { f ->
            val kanji = withKanji(f.form, reading, written)
            if (kanji != null) f.copy(written = kanji) else f
        }
    }
}
