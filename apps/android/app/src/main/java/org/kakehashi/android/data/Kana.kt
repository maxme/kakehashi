package org.kakehashi.android.data

/**
 * Kana helpers, ported from packages/core (kana.ts, hiragana-hint.ts): the reading a typed romaji
 * word stands for.
 */
object Kana {
    /** Romaji syllables as wanakana reads them on the web (see packages/core/src/kana.ts). */
    private val syllables: Map<String, String> = mapOf(
            "a" to "あ", "ba" to "ば", "be" to "べ", "bi" to "び", "bo" to "ぼ", "bu" to "ぶ", "bya" to "びゃ", "bye" to "びぇ",
            "byi" to "びぃ", "byo" to "びょ", "byu" to "びゅ", "ca" to "か", "ce" to "け", "cha" to "ちゃ", "che" to "ちぇ", "chi" to "ち",
            "cho" to "ちょ", "chu" to "ちゅ", "chya" to "ちゃ", "chye" to "ちぇ", "chyi" to "ちぃ", "chyo" to "ちょ", "chyu" to "ちゅ", "ci" to "き",
            "co" to "こ", "cu" to "く", "cwa" to "くぁ", "cwe" to "くぇ", "cwi" to "くぃ", "cwo" to "くぉ", "cwu" to "くぅ", "cya" to "ちゃ",
            "cye" to "ちぇ", "cyi" to "ちぃ", "cyo" to "ちょ", "cyu" to "ちゅ", "da" to "だ", "de" to "で", "dha" to "でゃ", "dhe" to "でぇ",
            "dhi" to "でぃ", "dho" to "でょ", "dhu" to "でゅ", "di" to "ぢ", "do" to "ど", "du" to "づ", "dwa" to "どぁ", "dwe" to "どぇ",
            "dwi" to "どぃ", "dwo" to "どぉ", "dwu" to "どぅ", "dya" to "ぢゃ", "dye" to "ぢぇ", "dyi" to "ぢぃ", "dyo" to "ぢょ", "dyu" to "ぢゅ",
            "e" to "え", "fa" to "ふぁ", "fe" to "ふぇ", "fi" to "ふぃ", "fo" to "ふぉ", "fu" to "ふ", "fwa" to "ふぁ", "fwe" to "ふぇ",
            "fwi" to "ふぃ", "fwo" to "ふぉ", "fwu" to "ふぅ", "fya" to "ふゃ", "fye" to "ふぇ", "fyi" to "ふぃ", "fyo" to "ふょ", "fyu" to "ふゅ",
            "ga" to "が", "ge" to "げ", "gi" to "ぎ", "go" to "ご", "gu" to "ぐ", "gwa" to "ぐぁ", "gwe" to "ぐぇ", "gwi" to "ぐぃ",
            "gwo" to "ぐぉ", "gwu" to "ぐぅ", "gya" to "ぎゃ", "gye" to "ぎぇ", "gyi" to "ぎぃ", "gyo" to "ぎょ", "gyu" to "ぎゅ", "ha" to "は",
            "he" to "へ", "hi" to "ひ", "ho" to "ほ", "hu" to "ふ", "hya" to "ひゃ", "hye" to "ひぇ", "hyi" to "ひぃ", "hyo" to "ひょ",
            "hyu" to "ひゅ", "i" to "い", "ja" to "じゃ", "je" to "じぇ", "ji" to "じ", "jo" to "じょ", "ju" to "じゅ", "jya" to "じゃ",
            "jye" to "じぇ", "jyi" to "じぃ", "jyo" to "じょ", "jyu" to "じゅ", "ka" to "か", "ke" to "け", "ki" to "き", "ko" to "こ",
            "ku" to "く", "kwa" to "くぁ", "kwe" to "くぇ", "kwi" to "くぃ", "kwo" to "くぉ", "kwu" to "くぅ", "kya" to "きゃ", "kye" to "きぇ",
            "kyi" to "きぃ", "kyo" to "きょ", "kyu" to "きゅ", "la" to "ぁ", "lca" to "ヵ", "lce" to "ヶ", "le" to "ぇ", "li" to "ぃ",
            "lka" to "ヵ", "lke" to "ヶ", "lo" to "ぉ", "ltsu" to "っ", "ltu" to "っ", "lu" to "ぅ", "lwa" to "ゎ", "lya" to "ゃ",
            "lye" to "ぇ", "lyi" to "ぃ", "lyo" to "ょ", "lyu" to "ゅ", "ma" to "ま", "me" to "め", "mi" to "み", "mo" to "も",
            "mu" to "む", "mya" to "みゃ", "mye" to "みぇ", "myi" to "みぃ", "myo" to "みょ", "myu" to "みゅ", "na" to "な", "ne" to "ね",
            "ni" to "に", "no" to "の", "nu" to "ぬ", "nya" to "にゃ", "nye" to "にぇ", "nyi" to "にぃ", "nyo" to "にょ", "nyu" to "にゅ",
            "o" to "お", "pa" to "ぱ", "pe" to "ぺ", "pi" to "ぴ", "po" to "ぽ", "pu" to "ぷ", "pya" to "ぴゃ", "pye" to "ぴぇ",
            "pyi" to "ぴぃ", "pyo" to "ぴょ", "pyu" to "ぴゅ", "qa" to "くぁ", "qe" to "くぇ", "qi" to "くぃ", "qo" to "くぉ", "qu" to "くぅ",
            "qwa" to "くぁ", "qwe" to "くぇ", "qwi" to "くぃ", "qwo" to "くぉ", "qwu" to "くぅ", "qya" to "くゃ", "qye" to "くぇ", "qyi" to "くぃ",
            "qyo" to "くょ", "qyu" to "くゅ", "ra" to "ら", "re" to "れ", "ri" to "り", "ro" to "ろ", "ru" to "る", "rya" to "りゃ",
            "rye" to "りぇ", "ryi" to "りぃ", "ryo" to "りょ", "ryu" to "りゅ", "sa" to "さ", "se" to "せ", "sha" to "しゃ", "she" to "しぇ",
            "shi" to "し", "sho" to "しょ", "shu" to "しゅ", "shya" to "しゃ", "shye" to "しぇ", "shyi" to "しぃ", "shyo" to "しょ", "shyu" to "しゅ",
            "si" to "し", "so" to "そ", "su" to "す", "swa" to "すぁ", "swe" to "すぇ", "swi" to "すぃ", "swo" to "すぉ", "swu" to "すぅ",
            "sya" to "しゃ", "sye" to "しぇ", "syi" to "しぃ", "syo" to "しょ", "syu" to "しゅ", "ta" to "た", "te" to "て", "tha" to "てゃ",
            "the" to "てぇ", "thi" to "てぃ", "tho" to "てょ", "thu" to "てゅ", "ti" to "ち", "to" to "と", "tsa" to "つぁ", "tse" to "つぇ",
            "tsi" to "つぃ", "tso" to "つぉ", "tsu" to "つ", "tu" to "つ", "twa" to "とぁ", "twe" to "とぇ", "twi" to "とぃ", "two" to "とぉ",
            "twu" to "とぅ", "tya" to "ちゃ", "tye" to "ちぇ", "tyi" to "ちぃ", "tyo" to "ちょ", "tyu" to "ちゅ", "u" to "う", "va" to "ゔぁ",
            "ve" to "ゔぇ", "vi" to "ゔぃ", "vo" to "ゔぉ", "vu" to "ゔ", "vya" to "ゔゃ", "vye" to "ゔぇ", "vyi" to "ゔぃ", "vyo" to "ゔょ",
            "vyu" to "ゔゅ", "wa" to "わ", "we" to "うぇ", "wha" to "うぁ", "whe" to "うぇ", "whi" to "うぃ", "who" to "うぉ", "whu" to "う",
            "wi" to "うぃ", "wo" to "を", "wu" to "う", "xa" to "ぁ", "xca" to "ヵ", "xce" to "ヶ", "xe" to "ぇ", "xi" to "ぃ",
            "xka" to "ヵ", "xke" to "ヶ", "xn" to "ん", "xo" to "ぉ", "xtsu" to "っ", "xtu" to "っ", "xu" to "ぅ", "xwa" to "ゎ",
            "xya" to "ゃ", "xye" to "ぇ", "xyi" to "ぃ", "xyo" to "ょ", "xyu" to "ゅ", "ya" to "や", "ye" to "いぇ", "yi" to "い",
            "yo" to "よ", "yu" to "ゆ", "za" to "ざ", "ze" to "ぜ", "zi" to "じ", "zo" to "ぞ", "zu" to "ず", "zya" to "じゃ",
            "zye" to "じぇ", "zyi" to "じぃ", "zyo" to "じょ", "zyu" to "じゅ",
    )

    private val longestFirst = syllables.keys.sortedByDescending { it.length }

    /** Hiragana for romaji, or null when some part of it is not a syllable. */
    fun romajiToHiragana(input: String): String? {
        // "nn" not followed by a vowel is one ん ("shinnya" is しんや), as on the web.
        val s = input.lowercase().replace(Regex("[\\s-]+"), "").replace(Regex("nn(?![aiueo])"), "n'")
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
    fun hiraganaHint(input: String): String? {
        val typed = input.trim()
        if (typed.isEmpty() || typed.any { it.isWhitespace() || it == '#' || !it.isLetter() && it != '-' && it != '\'' }) return null
        if (!typed.all { it.code < 0x80 }) return null
        return romajiToHiragana(typed)
    }

    private val vowelOf: Map<String, String> = buildMap {
        for ((vowel, chars) in listOf(
            "a" to "あぁかがさざただなはばぱまやゃらわ",
            "i" to "いぃきぎしじちぢにひびぴみり",
            "u" to "うぅくぐすずつづぬふぶぷむゆゅるゔ",
            "e" to "えぇけげせぜてでねへべぺめれ",
            "o" to "おぉこごそぞとどのほぼぽもよょろを",
        )) for (c in chars) put(c.toString(), vowel)
    }

    /**
     * A forgiving spelling key for hiragana, the same as looseKana in packages/core/src/kana.ts:
     * long vowels, small っ, a ん before な-row, and kana that sound alike are all one key.
     */
    fun looseKana(hiragana: String): String {
        val chars = hiragana.replace("ー", "").map { it.toString() }
        val out = StringBuilder()
        var previousVowel = ""
        chars.forEachIndexed { i, raw ->
            val c = SAME_SOUND[raw] ?: raw
            if (c == "っ") return@forEachIndexed
            val next = chars.getOrNull(i + 1)
            if (c == "ん" && next != null && "なにぬねの".contains(next)) return@forEachIndexed
            val plain = PLAIN_VOWEL[c]
            val lengthens = plain != null && (
                plain == previousVowel ||
                    (plain == "u" && previousVowel == "o") ||
                    (plain == "i" && previousVowel == "e")
                )
            if (lengthens) return@forEachIndexed
            out.append(c)
            previousVowel = vowelOf[c] ?: ""
        }
        return out.toString()
    }

    private val SAME_SOUND = mapOf("は" to "わ", "を" to "お", "へ" to "え", "ぢ" to "じ", "づ" to "ず")
    private val PLAIN_VOWEL = mapOf("あ" to "a", "い" to "i", "う" to "u", "え" to "e", "お" to "o")

    /** Katakana to hiragana, other characters unchanged. */
    fun katakanaToHiragana(text: String): String = buildString {
        for (c in text) append(if (c.code in 0x30A1..0x30F6) (c.code - 0x60).toChar() else c)
    }

}
