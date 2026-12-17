package org.kakehashi.android.data

/**
 * `A #compare B` (packages/core compareQuerySides): the two sides to compare, or null when the
 * query is not of that form.
 */
fun compareQuerySides(input: String): Pair<String, String>? {
    val match = Regex("""^\s*(.+?)\s*#compare\s*(.+?)\s*$""", RegexOption.IGNORE_CASE).find(input) ?: return null
    return match.groupValues[1] to match.groupValues[2]
}

/** One side of a comparison: a kanji (its details) or a word (its first match). */
sealed interface CompareSide {
    val header: String

    data class Kanji(val literal: String, val detail: KanjiDetail?) : CompareSide {
        override val header: String get() = literal
    }

    data class Word(val query: String, val entry: EntryDetails?) : CompareSide {
        override val header: String get() = query
    }
}

data class CompareCell(val text: String, val shared: Boolean = false)

data class CompareRow(val label: String, val left: List<CompareCell>, val right: List<CompareCell>)

private fun norm(s: String) = s.trim().lowercase()

private fun readingsOf(side: CompareSide): List<String> = when (side) {
    is CompareSide.Kanji -> side.detail?.let { (it.onReadings + it.kunReadings).distinct() }.orEmpty()
    is CompareSide.Word -> side.entry?.readings?.map { it.text }?.distinct().orEmpty()
}

private fun meaningsOf(side: CompareSide, lang: String): List<String> = when (side) {
    is CompareSide.Kanji -> side.detail?.meanings?.distinct().orEmpty()
    is CompareSide.Word -> side.entry?.senses?.let { senses ->
        senses[lang].orEmpty().ifEmpty { senses["en"].orEmpty() }
    }?.flatMap { it.glosses }?.distinct().orEmpty()
}

private fun jlptOf(side: CompareSide): Int? = when (side) {
    is CompareSide.Kanji -> side.detail?.jlpt
    is CompareSide.Word -> side.entry?.jlpt
}

private fun rankOf(side: CompareSide): Int? = when (side) {
    is CompareSide.Kanji -> side.detail?.frequency
    is CompareSide.Word -> side.entry?.rank
}

private fun strokesOf(side: CompareSide): Int? = (side as? CompareSide.Kanji)?.detail?.strokeCount

private fun componentsOf(side: CompareSide): List<String> = (side as? CompareSide.Kanji)?.detail?.components?.distinct().orEmpty()

/**
 * The reading a word gives a kanji, from its furigana (花 in 花火 reads はな). Null when the word
 * does not split that kanji out. Same rule as kanjiReadingInWord in packages/core.
 */
fun readingInWord(literal: String, entry: EntryDetails): String? =
    entry.furigana?.firstOrNull { it.text == literal && it.reading != null }?.reading

/**
 * The rows of the comparison, as on the web: a value that both sides share is marked. Traits and
 * components belong to kanji only; a word has no value there, so the cell stays empty.
 */
fun compareRows(left: CompareSide, right: CompareSide, lang: String): List<CompareRow> {
    fun list(label: String, l: List<String>, r: List<String>): CompareRow {
        val ln = l.map(::norm).toSet()
        val rn = r.map(::norm).toSet()
        return CompareRow(label, l.map { CompareCell(it, norm(it) in rn) }, r.map { CompareCell(it, norm(it) in ln) })
    }

    fun scalar(label: String, l: String?, r: String?, shared: Boolean): CompareRow = CompareRow(
        label,
        listOfNotNull(l).map { CompareCell(it, shared) },
        listOfNotNull(r).map { CompareCell(it, shared) },
    )

    val leftJlpt = jlptOf(left)
    val rows = mutableListOf(
        list("Lectures", readingsOf(left), readingsOf(right)),
        list("Sens", meaningsOf(left, lang), meaningsOf(right, lang)),
        scalar("JLPT", leftJlpt?.let { "N$it" }, jlptOf(right)?.let { "N$it" }, leftJlpt != null && leftJlpt == jlptOf(right)),
        scalar("Rang", rankOf(left)?.toString(), rankOf(right)?.toString(), false),
        scalar("Traits", strokesOf(left)?.toString(), strokesOf(right)?.toString(), false),
        list("Composants", componentsOf(left), componentsOf(right)),
    )

    // A kanji next to a word: the reading the word gives that kanji.
    val kanji = listOf(left, right).filterIsInstance<CompareSide.Kanji>().firstOrNull()
    val word = listOf(left, right).filterIsInstance<CompareSide.Word>().firstOrNull()
    val reading = kanji?.let { k -> word?.entry?.let { readingInWord(k.literal, it) } }
    if (reading != null) {
        val cell = listOf(CompareCell(reading))
        rows += CompareRow("Lecture dans le mot", if (left is CompareSide.Word) cell else emptyList(), if (right is CompareSide.Word) cell else emptyList())
    }
    return rows
}
