package org.kakehashi.android.data

/**
 * Kana helpers, ported from packages/core (kana.ts, hiragana-hint.ts): the reading a typed romaji
 * word stands for.
 */
object Kana {
    private val syllables: Map<String, String> = buildMap {
        // vowels
        put("a", "あ"); put("i", "い"); put("u", "う"); put("e", "え"); put("o", "お")
        val table = listOf(
            listOf("ka", "か"), listOf("ki", "き"), listOf("ku", "く"), listOf("ke", "け"), listOf("ko", "こ"),
            listOf("ga", "が"), listOf("gi", "ぎ"), listOf("gu", "ぐ"), listOf("ge", "げ"), listOf("go", "ご"),
            listOf("sa", "さ"), listOf("shi", "し"), listOf("si", "し"), listOf("su", "す"), listOf("se", "せ"), listOf("so", "そ"),
            listOf("za", "ざ"), listOf("ji", "じ"), listOf("zi", "じ"), listOf("zu", "ず"), listOf("ze", "ぜ"), listOf("zo", "ぞ"),
            listOf("ta", "た"), listOf("chi", "ち"), listOf("ti", "ち"), listOf("tsu", "つ"), listOf("tu", "つ"), listOf("te", "て"), listOf("to", "と"),
            listOf("da", "だ"), listOf("de", "で"), listOf("do", "ど"),
            listOf("na", "な"), listOf("ni", "に"), listOf("nu", "ぬ"), listOf("ne", "ね"), listOf("no", "の"),
            listOf("ha", "は"), listOf("hi", "ひ"), listOf("fu", "ふ"), listOf("hu", "ふ"), listOf("he", "へ"), listOf("ho", "ほ"),
            listOf("ba", "ば"), listOf("bi", "び"), listOf("bu", "ぶ"), listOf("be", "べ"), listOf("bo", "ぼ"),
            listOf("pa", "ぱ"), listOf("pi", "ぴ"), listOf("pu", "ぷ"), listOf("pe", "ぺ"), listOf("po", "ぽ"),
            listOf("ma", "ま"), listOf("mi", "み"), listOf("mu", "む"), listOf("me", "め"), listOf("mo", "も"),
            listOf("ya", "や"), listOf("yu", "ゆ"), listOf("yo", "よ"),
            listOf("ra", "ら"), listOf("ri", "り"), listOf("ru", "る"), listOf("re", "れ"), listOf("ro", "ろ"),
            listOf("wa", "わ"), listOf("wo", "を"),
            listOf("kya", "きゃ"), listOf("kyu", "きゅ"), listOf("kyo", "きょ"),
            listOf("gya", "ぎゃ"), listOf("gyu", "ぎゅ"), listOf("gyo", "ぎょ"),
            listOf("sha", "しゃ"), listOf("shu", "しゅ"), listOf("sho", "しょ"), listOf("sya", "しゃ"), listOf("syu", "しゅ"), listOf("syo", "しょ"),
            listOf("ja", "じゃ"), listOf("ju", "じゅ"), listOf("jo", "じょ"), listOf("jya", "じゃ"), listOf("jyu", "じゅ"), listOf("jyo", "じょ"),
            listOf("cha", "ちゃ"), listOf("chu", "ちゅ"), listOf("cho", "ちょ"), listOf("tya", "ちゃ"), listOf("tyu", "ちゅ"), listOf("tyo", "ちょ"),
            listOf("nya", "にゃ"), listOf("nyu", "にゅ"), listOf("nyo", "にょ"),
            listOf("hya", "ひゃ"), listOf("hyu", "ひゅ"), listOf("hyo", "ひょ"),
            listOf("bya", "びゃ"), listOf("byu", "びゅ"), listOf("byo", "びょ"),
            listOf("pya", "ぴゃ"), listOf("pyu", "ぴゅ"), listOf("pyo", "ぴょ"),
            listOf("mya", "みゃ"), listOf("myu", "みゅ"), listOf("myo", "みょ"),
            listOf("rya", "りゃ"), listOf("ryu", "りゅ"), listOf("ryo", "りょ"),
        )
        for ((romaji, kana) in table) put(romaji, kana)
    }

    private val longestFirst = syllables.keys.sortedByDescending { it.length }

    /** Hiragana for romaji, or null when some part of it is not a syllable. */
    fun romajiToHiragana(input: String): String? {
        val s = input.lowercase().replace(Regex("[\\s-]+"), "")
        val out = StringBuilder()
        var i = 0
        while (i < s.length) {
            val c = s[i]
            val rest = s.substring(i)
            val match = longestFirst.firstOrNull { rest.startsWith(it) }
            when {
                match != null -> {
                    out.append(syllables.getValue(match))
                    i += match.length
                }
                c == 'n' && s.getOrNull(i + 1) == '\'' -> {
                    out.append('ん')
                    i += 2
                }
                c == 'n' && (i + 1 == s.length || s[i + 1] !in "aiueoy") -> {
                    out.append('ん')
                    i++
                }
                i + 1 < s.length && s[i + 1] == c && c !in "aiueon" -> {
                    out.append('っ')
                    i++
                }
                else -> return null
            }
        }
        return out.toString()
    }

    /** The hiragana a romaji word reads as, shown while typing; null unless it converts fully. */
    fun hiraganaHint(input: String): String? = romajiReadings(input).firstOrNull()

    /**
     * Every hiragana reading a romaji word can stand for, the most usual first; empty unless it is
     * romaji that converts fully. An "n" before "y" is き-row ("shinya" is しにゃ) or ん then や
     * ("shinya" is しんや), as on the web.
     */
    fun romajiReadings(input: String): List<String> {
        val typed = input.trim()
        if (typed.isEmpty() || typed.any { it.isWhitespace() || it == '#' || !it.isLetter() && it != '-' && it != '\'' }) return emptyList()
        if (!typed.all { it.code < 0x80 }) return emptyList()
        val lower = typed.lowercase()
        var spellings = listOf("")
        lower.forEachIndexed { i, c ->
            spellings = if (c == 'n' && i > 0 && lower.getOrNull(i + 1) == 'y') {
                spellings.flatMap { listOf(it + "n", it + "n'") }
            } else {
                spellings.map { it + c }
            }
        }
        return spellings.mapNotNull { romajiToHiragana(it) }.distinct()
    }

    /** Katakana to hiragana, other characters unchanged. */
    fun katakanaToHiragana(text: String): String = buildString {
        for (c in text) append(if (c.code in 0x30A1..0x30F6) (c.code - 0x60).toChar() else c)
    }

}
