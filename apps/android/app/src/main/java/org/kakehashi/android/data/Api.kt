package org.kakehashi.android.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import okhttp3.OkHttpClient
import okhttp3.Request

/** The read-only part of the Kakehashi API the app uses: search and a word's details. */
class KakehashiApi(
    private val serverUrl: () -> String,
    private val client: OkHttpClient = OkHttpClient(),
) {
    private val json = Json { ignoreUnknownKeys = true }

    suspend fun search(query: String, lang: String): List<SearchResult> = withContext(Dispatchers.IO) {
        val input = buildJsonObject {
            put("q", query)
            put("lang", lang)
        }
        get(trpcQueryUrl(serverUrl(), "search", input), SearchResponse.serializer()).results
    }

    suspend fun entry(id: Int, lang: String): EntryDetails = withContext(Dispatchers.IO) {
        val input = buildJsonObject {
            put("id", id)
            put("lang", lang)
        }
        get(trpcQueryUrl(serverUrl(), "entry", input), EntryDetails.serializer())
    }

    private fun <T> get(url: String, serializer: kotlinx.serialization.KSerializer<T>): T {
        val request = Request.Builder().url(url).get().build()
        client.newCall(request).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (body.isEmpty()) throw ApiException("empty answer (HTTP ${response.code})")
            return decodeTrpcResponse(body, json, serializer)
        }
    }
}
