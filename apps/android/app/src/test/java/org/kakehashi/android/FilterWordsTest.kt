package org.kakehashi.android.data

import org.junit.Assert.assertEquals
import org.junit.Test

class FilterWordsTest {
    @Test
    fun `hashtags are filters, the rest is the text`() {
        assertEquals("neko" to setOf(SearchFilter.NOUN), parseFilterWords("neko #noun").let { it.first to it.second })
        assertEquals("cat" to setOf(SearchFilter.COMMON, SearchFilter.JLPT5), parseFilterWords("  cat #commun   #JLPT5 ").let { it.first to it.second })
    }

    @Test
    fun `unknown hashtags stay in the text`() {
        assertEquals("#kanji cat" to emptySet<SearchFilter>(), parseFilterWords("#kanji cat").let { it.first to it.second })
    }

    @Test
    fun `a filter-only query has no text`() {
        assertEquals("" to setOf(SearchFilter.YOJI), parseFilterWords("#yoji").let { it.first to it.second })
    }
}
