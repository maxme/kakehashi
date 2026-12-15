package org.kakehashi.android.data

/**
 * The search filters of the web app (packages/core/src/filters.ts): the results of a search that
 * have a sense of a part of speech, or a word of a JLPT level. Each filter needs all its conditions.
 */
enum class SearchFilter(val label: String, val tag: String, private val test: (SearchResult) -> Boolean) {
    COMMON("commun", "commun", { it.rank < 1000 }),
    JLPT1("JLPT N1", "jlpt1", { it.jlpt == 1 }),
    JLPT2("JLPT N2", "jlpt2", { it.jlpt == 2 }),
    JLPT3("JLPT N3", "jlpt3", { it.jlpt == 3 }),
    JLPT4("JLPT N4", "jlpt4", { it.jlpt == 4 }),
    JLPT5("JLPT N5", "jlpt5", { it.jlpt == 5 }),
    EXPRESSION("expression", "exp", partOfSpeech("^exp$")),
    NOUN("nom", "noun", partOfSpeech("^n(-|$)")),
    VERB("verbe", "verb", partOfSpeech("^v")),
    ADJECTIVE("adjectif", "adj", partOfSpeech("^adj-")),
    ADVERB("adverbe", "adv", partOfSpeech("^adv(-to)?$")),
    YOJI("yoji", "yoji", misc("^yoji$")),
    IDIOM("idiome", "id", { misc("^id$")(it) && partOfSpeech("^exp$")(it) }),
    PROVERB("proverbe", "proverb", misc("^proverb$"));

    fun matches(result: SearchResult): Boolean = test(result)
}

/**
 * The text of a query without its "#tag" words, and the filters they name: "neko #noun" is "neko"
 * with NOUN. Unknown hashtags stay in the text, as on the web (packages/core parseFilters).
 */
fun parseFilterWords(input: String): Pair<String, Set<SearchFilter>> {
    val found = linkedSetOf<SearchFilter>()
    val text = input.replace(Regex("#(\\p{L}[\\p{L}\\p{N}]*)")) { match ->
        val filter = SearchFilter.entries.firstOrNull { it.tag == match.groupValues[1].lowercase() }
            ?: return@replace match.value
        found += filter
        " "
    }.replace(Regex("\\s+"), " ").trim()
    return text to found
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
