package org.kakehashi.android.ui

import org.kakehashi.android.data.SearchSense

/** The word page's frequency bar, rarest first (see frequencyLevel). */
val FREQUENCY_LEVEL_LABELS = listOf("Rare", "Top 30 000", "Top 10 000", "Top 3 000", "Top 1 000")

/** How common a word is, from its rank in a frequency list: 5 for the 1 000 most frequent, 1 for the rarest (as packages/core). */
fun frequencyLevel(rank: Int): Int = when {
    rank <= 1000 -> 5
    rank <= 3000 -> 4
    rank <= 10000 -> 3
    rank <= 30000 -> 2
    else -> 1
}

/** A part of speech as JMdict tags it, in short readable French ("v1" → "verbe ichidan"). */
fun partOfSpeechLabel(tag: String): String = when {
    tag == "n" -> "nom"
    tag.startsWith("n-") -> "nom"
    tag == "exp" -> "expression"
    tag == "yoji" -> "yoji"
    tag == "v1" -> "verbe ichidan"
    tag.startsWith("v5") -> "verbe godan"
    tag.startsWith("vs") -> "verbe suru"
    tag == "vk" -> "verbe kuru"
    tag.startsWith("adj-i") -> "adjectif en -i"
    tag.startsWith("adj-na") -> "adjectif en -na"
    tag.startsWith("adj") -> "adjectif"
    tag.startsWith("adv") -> "adverbe"
    tag.startsWith("v") -> "verbe"
    else -> tag
}

/** The parts of speech of a sense, joined: "verbe ichidan · transitif". */
fun senseLabel(sense: SearchSense): String =
    sense.partsOfSpeech.map(::partOfSpeechLabel).distinct().joinToString(" · ")

/** Frequency and JLPT badges shown next to a word, in the same order as the web app. */
fun badges(rank: Int, jlpt: Int?, frequency: Int?): List<String> = buildList {
    if (rank < 1000) add("courant")
    if (frequency != null) add("top $frequency")
    if (jlpt != null) add("JLPT N$jlpt")
}
