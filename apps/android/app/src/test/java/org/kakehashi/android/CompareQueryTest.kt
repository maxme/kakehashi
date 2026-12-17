package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.kakehashi.android.data.FuriganaSegment
import org.kakehashi.android.data.EntryDetails
import org.kakehashi.android.data.compareQuerySides
import org.kakehashi.android.data.readingInWord

class CompareQueryTest {
    @Test
    fun readsBothSides() {
        assertEquals("花" to "花火", compareQuerySides("花 #compare 花火"))
        assertEquals("花" to "花火", compareQuerySides("花#compare花火"))
        assertEquals("neko" to "inu", compareQuerySides("  neko  #COMPARE  inu  "))
    }

    @Test
    fun isNullWhenASideIsMissingOrTheQueryIsOrdinary() {
        assertNull(compareQuerySides("花 #compare"))
        assertNull(compareQuerySides("#compare 花"))
        assertNull(compareQuerySides("花"))
        assertNull(compareQuerySides("花 #kanji"))
    }

    @Test
    fun readsTheKanjiAsTheWordReadsIt() {
        // 花火 (はなび): 花 reads はな here, not か.
        val hanabi = EntryDetails(
            id = 1,
            furigana = listOf(FuriganaSegment("花", "はな"), FuriganaSegment("火", "び")),
        )
        assertEquals("はな", readingInWord("花", hanabi))
        assertEquals("び", readingInWord("火", hanabi))
        assertNull(readingInWord("猫", hanabi))
    }
}
