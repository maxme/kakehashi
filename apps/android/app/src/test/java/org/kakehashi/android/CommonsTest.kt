package org.kakehashi.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.kakehashi.android.data.commonsAudioUrl

class CommonsTest {
    @Test
    fun `takes the first pronunciation file that exists`() {
        val answer = """{"query":{"pages":{"-1":{"ns":6,"title":"File:Ja-猫.oga","missing":""},""" +
            """"123":{"ns":6,"title":"File:Ja-ねこ.ogg","imageinfo":[{"url":"https://upload.wikimedia.org/neko.ogg"}]}}}}"""
        assertEquals("https://upload.wikimedia.org/neko.ogg", commonsAudioUrl(answer))
    }

    @Test
    fun `is null when no file exists`() {
        assertNull(commonsAudioUrl("""{"query":{"pages":{"-1":{"ns":6,"title":"File:Ja-x.oga","missing":""}}}}"""))
    }

    @Test
    fun `is null when the answer has no pages`() {
        assertNull(commonsAudioUrl("""{"batchcomplete":""}"""))
    }
}
