package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.kakehashi.android.data.Kana

class KanaTest {
    @Test
    fun `a romaji word shows its hiragana`() {
        assertEquals("ねこ", Kana.hiraganaHint("neko"))
        assertEquals("にほん", Kana.hiraganaHint("  nihon "))
        assertEquals("たべます", Kana.hiraganaHint("tabemasu"))
        assertEquals("がっこう", Kana.hiraganaHint("gakkou"))
        assertEquals("しゃしん", Kana.hiraganaHint("shashin"))
    }

    @Test
    fun `nothing is shown when the romaji does not convert fully`() {
        assertNull(Kana.hiraganaHint("cat"))
        assertNull(Kana.hiraganaHint("xyz"))
        assertNull(Kana.hiraganaHint(""))
    }

    @Test
    fun `nothing is shown for kana, kanji, hashtags or several words`() {
        assertNull(Kana.hiraganaHint("ねこ"))
        assertNull(Kana.hiraganaHint("猫"))
        assertNull(Kana.hiraganaHint("neko #noun"))
        assertNull(Kana.hiraganaHint("neko cat"))
    }

    @Test
    fun `the suggestion prefix is the reading or kanji typed`() {
        assertEquals("ねこ", Kana.suggestionPrefix("ねこ"))
        assertEquals("ねこ", Kana.suggestionPrefix("ネコ"))
        assertEquals("猫", Kana.suggestionPrefix("猫"))
        assertEquals("ねこ", Kana.suggestionPrefix("neko"))
        assertNull(Kana.suggestionPrefix("cat"))
        assertNull(Kana.suggestionPrefix("neko #noun"))
        assertNull(Kana.suggestionPrefix(""))
    }
}
