package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.kakehashi.android.data.Conjugation
import org.kakehashi.android.data.ConjugatedForm

class ConjugationTest {
    private fun form(table: List<ConjugatedForm>?, label: String) = table?.first { it.label == label }?.form

    private fun written(table: List<ConjugatedForm>?, label: String) = table?.first { it.label == label }?.written

    @Test
    fun `ichidan verbs`() {
        val t = Conjugation.table("たべる", listOf("v1"))
        assertEquals("たべる", form(t, "Dictionary form"))
        assertEquals("たべます", form(t, "Polite"))
        assertEquals("たべた", form(t, "Past"))
        assertEquals("たべなかった", form(t, "Past negative"))
        assertEquals("たべて", form(t, "Te-form"))
        assertEquals("たべられる", form(t, "Potential"))
        assertEquals("たべろ", form(t, "Imperative"))
    }

    @Test
    fun `godan verbs by their ending`() {
        val t = Conjugation.table("かく", listOf("v5k"))
        assertEquals("かきます", form(t, "Polite"))
        assertEquals("かかない", form(t, "Negative"))
        assertEquals("かいた", form(t, "Past"))
        assertEquals("かいて", form(t, "Te-form"))
        assertEquals("かける", form(t, "Potential"))
        assertEquals("かかれる", form(t, "Passive"))
        assertEquals("かかせる", form(t, "Causative"))
        assertEquals("かこう", form(t, "Volitional"))
        assertEquals("かけ", form(t, "Imperative"))
        assertEquals("かけば", form(t, "Conditional"))
    }

    @Test
    fun `godan endings with っ, ん and い forms`() {
        assertEquals("かった", form(Conjugation.table("かう", listOf("v5u")), "Past"))
        assertEquals("しんだ", form(Conjugation.table("しぬ", listOf("v5n")), "Past"))
        assertEquals("よんで", form(Conjugation.table("よむ", listOf("v5m")), "Te-form"))
        assertEquals("いそいで", form(Conjugation.table("いそぐ", listOf("v5g")), "Te-form"))
    }

    @Test
    fun `行く keeps the i-sound in the te and ta forms`() {
        val t = Conjugation.table("いく", listOf("v5k-s"))
        assertEquals("いって", form(t, "Te-form"))
        assertEquals("いった", form(t, "Past"))
        assertEquals("いきます", form(t, "Polite"))
    }

    @Test
    fun `する and noun compounds`() {
        assertEquals("します", form(Conjugation.table("する", listOf("vs-i")), "Polite"))
        val compound = Conjugation.table("べんきょうする", listOf("vs-i"))
        assertEquals("べんきょうして", form(compound, "Te-form"))
        assertEquals("べんきょうできる", form(compound, "Potential"))
    }

    @Test
    fun `来る`() {
        val t = Conjugation.table("くる", listOf("vk"))
        assertEquals("きます", form(t, "Polite"))
        assertEquals("こない", form(t, "Negative"))
        assertEquals("こられる", form(t, "Potential"))
    }

    @Test
    fun `nothing for words that are not verbs`() {
        assertNull(Conjugation.table("ねこ", listOf("n")))
        assertNull(Conjugation.table("たかい", listOf("adj-i")))
    }

    @Test
    fun `each form written with the kanji of the dictionary form`() {
        val taberu = Conjugation.table("たべる", listOf("v1"), "食べる")
        assertEquals("食べる", written(taberu, "Dictionary form"))
        assertEquals("食べます", written(taberu, "Polite"))
        assertEquals("食べなかった", written(taberu, "Past negative"))
        assertEquals("行って", written(Conjugation.table("いく", listOf("v5k-s"), "行く"), "Te-form"))
        assertEquals("取り扱った", written(Conjugation.table("とりあつかう", listOf("v5u"), "取り扱う"), "Past"))
        assertEquals("勉強します", written(Conjugation.table("べんきょうする", listOf("vs-i"), "勉強する"), "Polite"))
    }

    @Test
    fun `no written form without kanji, or when the kanji's reading changes`() {
        assertNull(written(Conjugation.table("たべる", listOf("v1")), "Polite"))
        assertNull(written(Conjugation.table("たべる", listOf("v1"), "たべる"), "Polite"))
        // 来る: くる, but きます.
        assertNull(written(Conjugation.table("くる", listOf("vk"), "来る"), "Polite"))
    }
}
