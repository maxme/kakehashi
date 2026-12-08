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
    fun `a final n or an n before an apostrophe is ん`() {
        assertEquals("しん", Kana.hiraganaHint("shin"))
        assertEquals("かんい", Kana.hiraganaHint("kan'i"))
        assertEquals("しんぶん", Kana.hiraganaHint("shin'bun"))
    }

    @Test
    fun `an n before y reads both as ny and as ん then や`() {
        assertEquals(listOf("しにゃ", "しんや"), Kana.romajiReadings("shinya"))
        assertEquals(listOf("しにゃ", "しんや"), Kana.romajiReadings("Shinya"))
        assertEquals(listOf("こにゃく", "こんやく"), Kana.romajiReadings("konyaku"))
        assertEquals("にゃ", Kana.romajiReadings("nya").single())
    }

    @Test
    fun `an apostrophe after n gives ん before や`() {
        assertEquals(listOf("しんや"), Kana.romajiReadings("shin'ya"))
        assertEquals("しんにゃ", Kana.romajiReadings("shinnya").first())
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

}
