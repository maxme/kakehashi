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
    fun `an n before y is ny, and nn before y is ん then や`() {
        assertEquals("しにゃ", Kana.hiraganaHint("shinya"))
        assertEquals("しんや", Kana.hiraganaHint("shinnya"))
        assertEquals("しんや", Kana.hiraganaHint("shin'ya"))
        assertEquals("しん", Kana.hiraganaHint("shinn"))
        assertEquals("こにゃく", Kana.hiraganaHint("konyaku"))
    }

    @Test
    fun `du and di are づ and ぢ, as on the web`() {
        assertEquals("みかづき", Kana.hiraganaHint("mikaduki"))
        assertEquals("ぢどう", Kana.hiraganaHint("didou"))
        assertEquals("つづく", Kana.hiraganaHint("tsuduku"))
        assertEquals("ぢゃ", Kana.hiraganaHint("dya"))
        assertEquals("がっこう", Kana.hiraganaHint("gakkou"))
    }

    @Test
    fun `ca, ci, cu, ce, co and fa, fi, fe, fo are read as on the web`() {
        assertEquals("かこ", Kana.hiraganaHint("caco"))
        assertEquals("ふぁいる", Kana.hiraganaHint("fairu"))
    }

    @Test
    fun `rare romaji forms are read as on the web`() {
        assertEquals("てぃ", Kana.hiraganaHint("thi"))
        assertEquals("うぃ", Kana.hiraganaHint("wi"))
        assertEquals("うぇ", Kana.hiraganaHint("we"))
        assertEquals("う", Kana.hiraganaHint("wu"))
        assertEquals("いぇ", Kana.hiraganaHint("ye"))
        assertEquals("じぇ", Kana.hiraganaHint("je"))
        assertEquals("ゔぁ", Kana.hiraganaHint("va"))
        assertEquals("くぁ", Kana.hiraganaHint("qa"))
        assertEquals("つぁ", Kana.hiraganaHint("tsa"))
        assertEquals("くぁ", Kana.hiraganaHint("kwa"))
        assertEquals("ふぅ", Kana.hiraganaHint("fwu"))
        assertEquals("ぁ", Kana.hiraganaHint("xa"))
        assertEquals("ぃ", Kana.hiraganaHint("li"))
        assertEquals("っ", Kana.hiraganaHint("xtu"))
        assertEquals("っ", Kana.hiraganaHint("ltu"))
        assertEquals("ん", Kana.hiraganaHint("xn"))
        assertEquals("ぱあてぃい", Kana.hiraganaHint("paatelii"))
        assertEquals("ぱあてぃい", Kana.hiraganaHint("paathii"))
    }

    @Test
    fun `nn before a vowel keeps its vowel`() {
        assertEquals("おんな", Kana.hiraganaHint("onna"))
        assertEquals("こんにち", Kana.hiraganaHint("konnichi"))
    }

    @Test
    fun `the forgiving key of a reading ignores long vowels, small tsu and a ん before な-row`() {
        assertEquals("ぱてぃ", Kana.looseKana("ぱーてぃー"))
        assertEquals(Kana.looseKana("ぱーてぃー"), Kana.looseKana("ぱあてぃい"))
        assertEquals(Kana.looseKana("こにちは"), Kana.looseKana("こんにちは"))
        assertEquals(Kana.looseKana("がっこう"), Kana.looseKana("がこう"))
        assertEquals("かんじ", Kana.looseKana("かんじ"))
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
