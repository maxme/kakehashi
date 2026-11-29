package org.kakehashi.android.ui

import org.kakehashi.android.data.SearchSense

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
