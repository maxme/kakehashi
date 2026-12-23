package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Before
import org.junit.Test
import org.kakehashi.android.data.JdbcOfflineSql
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.SearchFilter
import org.kakehashi.android.data.parseFilterWords
import java.io.File

/** Runs the offline search on the real dictionary.db (made by `pnpm --filter @kakehashi/importer exec tsx src/export-sqlite.ts`). */
class OfflineDictionaryTest {
    private lateinit var dictionary: OfflineDictionary

    @Before
    fun open() {
        val file = File("src/main/assets/dictionary.db")
        assumeTrue("dictionary.db not generated yet", file.exists())
        dictionary = OfflineDictionary(JdbcOfflineSql(file.absolutePath))
    }

    @Test
    fun `a kana or kanji word finds its entry first`() {
        assertEquals(1467640, dictionary.search("ねこ", "en").first().id)
        assertEquals(1467640, dictionary.search("猫", "en").first().id)
        assertEquals(1467640, dictionary.search("ネコ", "en").first().id)
    }

    @Test
    fun `romaji is read as hiragana to find words`() {
        assertEquals(1467640, dictionary.search("neko", "en").first().id)
    }

    @Test
    fun `romaji with a long vowel or a different spelling finds the word, as on the web`() {
        assertTrue(dictionary.search("paatelii", "en").any { it.id == 1100760 }) // パーティー
        assertTrue(dictionary.search("paathii", "en").any { it.id == 1100760 })
    }

    @Test
    fun `an English word finds the words whose gloss has it`() {
        val results = dictionary.search("cat", "en")
        assertTrue(results.any { it.id == 1467640 })
    }

    @Test
    fun `a word equal to a gloss comes before the romaji reading of the same letters`() {
        // "chien" is also romaji for ちえん (遅延): the French gloss 犬 must come first, as on the web.
        assertEquals("犬", dictionary.search("chien", "fr").first().kanji.first())
    }

    @Test
    fun `a word of the first sense of a gloss comes before one of a later sense, as on the web`() {
        // "eat" is in the first sense of 食べる, and only in a later sense of 遣る (to do).
        assertEquals("たべる", dictionary.search("eat", "en").first().readings.first())
    }

    @Test
    fun `an English query matches the words of a gloss, whatever their case`() {
        assertTrue(dictionary.search("CAT", "en").any { it.id == 1467640 })
        assertTrue(dictionary.search("eat", "en").any { it.readings.contains("たべる") })
    }

    @Test
    fun `a French word without its accents finds the word with them`() {
        val results = dictionary.search("musee", "fr")
        assertTrue(results.any { r -> r.senses.any { s -> s.glosses.any { it.contains("musée") } } })
        assertTrue(dictionary.search("MUSÉE", "fr").any { r -> r.senses.any { s -> s.glosses.any { it.contains("musée") } } })
    }

    @Test
    fun `a Japanese prefix finds the words that start with it`() {
        assertTrue(dictionary.search("ねこ", "en").any { it.id == 1467640 })
        assertTrue(dictionary.search("たべ", "en").any { it.readings.contains("たべる") })
        assertTrue(dictionary.search("猫", "en").any { it.id == 1467640 })
    }

    @Test
    fun `romaji that is a prefix of a word finds the word`() {
        // "kinkyu" has no word of its own: it finds きんきゅう (緊急), as the web does.
        assertTrue(dictionary.search("kinkyu", "en").any { it.readings.contains("きんきゅう") })
    }

    @Test
    fun `a filter alone lists its words, most frequent first`() {
        assertEquals("", parseFilterWords("#id").first)
        val idioms = dictionary.byFilters(setOf(SearchFilter.IDIOM), "en")
        assertTrue(idioms.isNotEmpty())
        assertTrue(idioms.all { SearchFilter.IDIOM.matches(it) })
        assertTrue(idioms.zipWithNext().all { (a, b) -> a.rank <= b.rank })
    }

    @Test
    fun `a rare filter finds its words anywhere in the dictionary, not only among the first ranks`() {
        val proverbs = dictionary.byFilters(setOf(SearchFilter.PROVERB), "en")
        assertTrue(proverbs.isNotEmpty())
        assertTrue(proverbs.all { SearchFilter.PROVERB.matches(it) })
        val yoji = dictionary.byFilters(setOf(SearchFilter.YOJI), "en")
        assertTrue(yoji.isNotEmpty())
        assertTrue(yoji.all { SearchFilter.YOJI.matches(it) })
    }

    @Test
    fun `a tag filter reads every sense, even one without a gloss in the language shown`() {
        // 犬猿の仲: its idiom sense has no French gloss, so the French results do not show that sense.
        val found = dictionary.withFilters(dictionary.search("犬猿の仲", "fr"), setOf(SearchFilter.IDIOM))
        assertTrue(found.any { it.id == 1258340 })
    }

    @Test
    fun `a kanji page lists the words that use it`() {
        val cat = dictionary.kanji("猫", "en")!!
        assertTrue(cat.words.isNotEmpty())
        assertTrue(cat.words.all { w -> w.kanji.any { it.contains("猫") } })
        assertTrue(cat.words.any { it.id == 1467640 })
    }

    @Test
    fun `the expressions of a word use its first kanji`() {
        val eat = dictionary.search("食べる", "en").first()
        val entry = dictionary.entry(eat.id, "en")!!
        assertTrue(entry.expressions.all { it.kanji?.contains("食") == true })
    }

    @Test
    fun `an inflected form finds its dictionary word`() {
        assertTrue(dictionary.search("ochita", "en").any { it.readings.contains("おちる") })
        assertTrue(dictionary.search("おちた", "en").any { it.readings.contains("おちる") })
        assertTrue(dictionary.search("食べなかった", "en").any { it.readings.contains("たべる") })
    }

    @Test
    fun `results carry the badges and the glosses of the language`() {
        val cat = dictionary.search("猫", "en").first { it.id == 1467640 }
        assertEquals(listOf("猫"), cat.kanji)
        assertTrue(cat.senses.first().glosses.any { it.startsWith("cat") })
        assertEquals(5, cat.jlpt)
        assertTrue(cat.rank < 1000)
    }

    @Test
    fun `a word page has its senses, kanji and the furigana of its kanji`() {
        val eat = dictionary.search("食べる", "en").first()
        val entry = dictionary.entry(eat.id, "en")
        assertNotNull(entry)
        assertTrue(entry!!.senses["en"].orEmpty().any { it.glosses.any { g -> g.contains("eat") } })
        assertEquals("食", entry.furigana!!.first().text)
        assertEquals("た", entry.furigana!!.first().reading)
    }
}
