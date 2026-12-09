package org.kakehashi.android

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Test
import org.kakehashi.android.data.ApiException
import org.kakehashi.android.data.SearchResponse
import org.kakehashi.android.data.checkTrpcResponse
import org.kakehashi.android.data.decodeTrpcResponse
import org.kakehashi.android.data.NotSignedInException
import org.kakehashi.android.data.originOf
import org.kakehashi.android.data.trpcMutationBody
import org.kakehashi.android.data.trpcQueryUrl

private val json = Json { ignoreUnknownKeys = true }

class TrpcTest {
    @Test
    fun `builds a batched query URL with the input encoded`() {
        val input = buildJsonObject {
            put("q", "猫")
            put("lang", "en")
        }
        val url = trpcQueryUrl("http://10.0.2.2:3000/", "search", input)
        assertEquals(
            "http://10.0.2.2:3000/api/trpc/search?batch=1&input=" +
                "%7B%220%22%3A%7B%22q%22%3A%22%E7%8C%AB%22%2C%22lang%22%3A%22en%22%7D%7D",
            url,
        )
    }

    @Test
    fun `the origin of a server under a path is its scheme and host`() {
        assertEquals("https://menhiru.com", originOf("https://menhiru.com/japanese/kakehashi/"))
        assertEquals("http://10.0.2.2:3000", originOf("http://10.0.2.2:3000"))
    }

    @Test
    fun `reads the search results of a batched answer`() {
        val body = """[{"result":{"data":{"query":{"raw":"neko"},"results":[
            {"id":1467640,"kanji":["猫"],"readings":["ねこ"],
             "senses":[{"partsOfSpeech":["n"],"glosses":["cat"],"machineModel":null,"info":null}],
             "glossLang":"en","rank":50,"jlpt":5,"frequency":1504,"match":{"kind":"exact"}}
        ]}}}]"""
        val response = decodeTrpcResponse(body, json, SearchResponse.serializer())
        val word = response.results.single()
        assertEquals(1467640, word.id)
        assertEquals("猫", word.kanji.single())
        assertEquals(5, word.jlpt)
        assertEquals(1504, word.frequency)
        assertEquals(listOf("cat"), word.senses.single().glosses)
    }

    @Test
    fun `missing optional fields take their defaults`() {
        val body = """[{"result":{"data":{"results":[{"id":1}]}}}]"""
        val word = decodeTrpcResponse(body, json, SearchResponse.serializer()).results.single()
        assertEquals(1000, word.rank)
        assertNull(word.jlpt)
        assertEquals(emptyList<String>(), word.kanji)
    }

    @Test
    fun `an error answer becomes an ApiException with the server message`() {
        val body = """[{"error":{"json":{"message":"Not found","code":-32004}}}]"""
        val error = assertThrows(ApiException::class.java) {
            decodeTrpcResponse(body, json, SearchResponse.serializer())
        }
        assertEquals("Not found", error.message)
    }

    @Test
    fun `a procedure that returns nothing is accepted`() {
        checkTrpcResponse("""[{"result":{}}]""", json)
    }

    @Test
    fun `an unauthorized answer tells the reader to sign in`() {
        val body = """[{"error":{"json":{"message":"UNAUTHORIZED","data":{"code":"UNAUTHORIZED"}}}}]"""
        assertThrows(NotSignedInException::class.java) { checkTrpcResponse(body, json) }
    }

    @Test
    fun `a mutation body holds its input under the batch key`() {
        val input = buildJsonObject { put("listId", 3) }
        assertEquals("""{"0":{"listId":3}}""", trpcMutationBody(input))
    }
}
