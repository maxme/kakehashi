package org.kakehashi.android.data

/** The orders of the results, as the web offers them ("Trier par"). Relevance is the default. */
enum class SearchSort(val label: String) {
    RELEVANCE("Pertinence"),
    FREQUENCY("Fréquence"),
    JLPT_N5_FIRST("JLPT, N5 d'abord"),
    JLPT_N1_FIRST("JLPT, N1 d'abord"),
}

/**
 * Orders results the way the web does: by [sort], keeping the relevance order among ties. JLPT levels run
 * 1 (N1) to 5 (N5); entries without a level, or without a frequency, go last.
 */
fun sortResults(results: List<SearchResult>, sort: SearchSort): List<SearchResult> = when (sort) {
    SearchSort.RELEVANCE -> results
    SearchSort.FREQUENCY -> results.sortedWith(compareBy<SearchResult> { it.frequency == null }.thenBy { it.frequency ?: 0 })
    SearchSort.JLPT_N5_FIRST -> results.sortedWith(compareBy<SearchResult> { it.jlpt == null }.thenByDescending { it.jlpt ?: 0 })
    SearchSort.JLPT_N1_FIRST -> results.sortedWith(compareBy<SearchResult> { it.jlpt == null }.thenBy { it.jlpt ?: 0 })
}
