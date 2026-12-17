package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.kakehashi.android.data.compareQuerySides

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
}
