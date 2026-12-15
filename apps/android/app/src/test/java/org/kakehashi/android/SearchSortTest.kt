package org.kakehashi.android.data

import org.junit.Assert.assertEquals
import org.junit.Test

class SearchSortTest {
    private fun word(id: Int, jlpt: Int?, frequency: Int?) = SearchResult(id = id, jlpt = jlpt, frequency = frequency)

    private val results = listOf(
        word(1, jlpt = 1, frequency = null),
        word(2, jlpt = null, frequency = 900),
        word(3, jlpt = 5, frequency = 40),
        word(4, jlpt = 3, frequency = 7),
    )

    @Test
    fun `relevance keeps the order it came in`() {
        assertEquals(listOf(1, 2, 3, 4), sortResults(results, SearchSort.RELEVANCE).map { it.id })
    }

    @Test
    fun `frequency puts the most frequent first, words without one last`() {
        assertEquals(listOf(4, 3, 2, 1), sortResults(results, SearchSort.FREQUENCY).map { it.id })
    }

    @Test
    fun `JLPT N5 first, then N1 first, levels missing last`() {
        assertEquals(listOf(3, 4, 1, 2), sortResults(results, SearchSort.JLPT_N5_FIRST).map { it.id })
        assertEquals(listOf(1, 4, 3, 2), sortResults(results, SearchSort.JLPT_N1_FIRST).map { it.id })
    }

    @Test
    fun `ties keep the relevance order`() {
        val tied = listOf(word(10, jlpt = 4, frequency = 5), word(11, jlpt = 4, frequency = 5))
        assertEquals(listOf(10, 11), sortResults(tied, SearchSort.JLPT_N5_FIRST).map { it.id })
    }
}
