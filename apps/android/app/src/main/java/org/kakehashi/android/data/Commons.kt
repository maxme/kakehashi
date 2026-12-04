package org.kakehashi.android.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.IOException
import java.net.URLEncoder

/**
 * The Wikimedia Commons pronunciation file of a word (Ja-<word>.oga or .ogg), looked up as the web
 * app does. Offline, or when no file exists, the answer is null and nothing is shown.
 */
class CommonsAudio(private val client: OkHttpClient = OkHttpClient()) {
    /** The address of the first pronunciation file found for these words (written form, reading). */
    suspend fun audioUrl(words: List<String>): String? = withContext(Dispatchers.IO) {
        val titles = words.filter { it.isNotBlank() }.distinct()
            .flatMap { listOf("File:Ja-$it.oga", "File:Ja-$it.ogg") }
        if (titles.isEmpty()) return@withContext null
        val titlesParam = URLEncoder.encode(titles.joinToString("|"), "UTF-8")
        val url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&titles=$titlesParam"
        try {
            client.newCall(Request.Builder().url(url).header("User-Agent", "Kakehashi-Android").build())
                .execute()
                .use { response -> if (response.isSuccessful) commonsAudioUrl(response.body?.string().orEmpty()) else null }
        } catch (e: IOException) {
            null
        }
    }
}

/** The address of the first existing file in a Commons `query` answer, or null. */
fun commonsAudioUrl(answer: String): String? {
    val pages = Json.parseToJsonElement(answer).jsonObject["query"]?.jsonObject?.get("pages")?.jsonObject
        ?: return null
    return pages.values.firstNotNullOfOrNull { element ->
        val page = element.jsonObject
        if (page["missing"] != null) null
        else page["imageinfo"]?.jsonArray?.firstOrNull()?.jsonObject?.get("url")?.jsonPrimitive?.content
    }
}
