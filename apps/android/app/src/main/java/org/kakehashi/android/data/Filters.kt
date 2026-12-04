package org.kakehashi.android.data

/**
 * The search filters of the web app (packages/core/src/filters.ts): the results of a search that
 * have a sense of a part of speech, or a word of a JLPT level. Each filter needs all its conditions.
 */
enum class SearchFilter(val label: String, private val test: (SearchResult) -> Boolean) {
    COMMON("commun", { it.rank < 1000 }),
    JLPT1("JLPT N1", { it.jlpt == 1 }),
    JLPT2("JLPT N2", { it.jlpt == 2 }),
    JLPT3("JLPT N3", { it.jlpt == 3 }),
    JLPT4("JLPT N4", { it.jlpt == 4 }),
    JLPT5("JLPT N5", { it.jlpt == 5 }),
    EXPRESSION("expression", partOfSpeech("^exp$")),
    NOUN("nom", partOfSpeech("^n(-|$)")),
    VERB("verbe", partOfSpeech("^v")),
    ADJECTIVE("adjectif", partOfSpeech("^adj-")),
    ADVERB("adverbe", partOfSpeech("^adv(-to)?$")),
    YOJI("yoji", misc("^yoji$")),
    IDIOM("idiome", { misc("^id$")(it) && partOfSpeech("^exp$")(it) });

    fun matches(result: SearchResult): Boolean = test(result)

}

/** A word with a sense whose part of speech matches the pattern. */
private fun partOfSpeech(pattern: String): (SearchResult) -> Boolean {
    val regex = Regex(pattern)
    return { result -> result.senses.any { sense -> sense.partsOfSpeech.any(regex::containsMatchIn) } }
}

/** A word with a sense whose misc tag matches the pattern. */
private fun misc(pattern: String): (SearchResult) -> Boolean {
    val regex = Regex(pattern)
    return { result -> result.senses.any { sense -> sense.misc.any(regex::containsMatchIn) } }
}

/** The results that match every chosen filter (all results when none is chosen). */
fun filterResults(results: List<SearchResult>, filters: Set<SearchFilter>): List<SearchResult> =
    if (filters.isEmpty()) results else results.filter { result -> filters.all { it.matches(result) } }
