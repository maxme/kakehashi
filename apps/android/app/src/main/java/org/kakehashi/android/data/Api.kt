package org.kakehashi.android.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import java.text.SimpleDateFormat
import java.util.Locale
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

/**
 * The part of the Kakehashi API the app uses: search and words (public), the reader's lists and
 * sign-in (with the session cookie). Same endpoints and wire format as the web app.
 */
class KakehashiApi(
    private val serverUrl: () -> String,
    private val sessionCookie: () -> String?,
    private val client: OkHttpClient = OkHttpClient(),
) {
    private val json = Json { ignoreUnknownKeys = true }
    private val jsonType = "application/json".toMediaType()

    suspend fun search(query: String, lang: String): List<SearchResult> = withContext(Dispatchers.IO) {
        val input = buildJsonObject {
            put("q", query)
            put("lang", lang)
        }
        query("search", input, SearchResponse.serializer()).results
    }

    suspend fun entry(id: Int, lang: String): EntryDetails = withContext(Dispatchers.IO) {
        val input = buildJsonObject {
            put("id", id)
            put("lang", lang)
        }
        query("entry", input, EntryDetails.serializer())
    }

    suspend fun history(limit: Int = 50): List<SearchHistoryItem> = withContext(Dispatchers.IO) {
        query("history.list", buildJsonObject { put("limit", limit) }, ListSerializer(SearchHistoryItem.serializer()))
    }

    suspend fun recordSearch(query: String, lang: String) = withContext(Dispatchers.IO) {
        mutateVoid("history.record", buildJsonObject {
            put("query", query)
            put("lang", lang)
        })
    }

    suspend fun clearHistory() = withContext(Dispatchers.IO) {
        mutateVoid("history.clear", JsonObject(emptyMap()))
    }

    /** The reader's saved display preferences (empty when none were saved yet). */
    suspend fun preferences(): Map<String, String> = withContext(Dispatchers.IO) {
        query("preferences.get", JsonObject(emptyMap()), MapSerializer(String.serializer(), String.serializer()))
    }

    /** Saves the given preferences on the account; the others are kept. */
    suspend fun savePreferences(values: Map<String, String>) = withContext(Dispatchers.IO) {
        mutateVoid("preferences.set", JsonObject(values.mapValues { JsonPrimitive(it.value) }))
    }

    suspend fun myLists(): List<ListSummary> = withContext(Dispatchers.IO) {
        query("lists.list", JsonObject(emptyMap()), ListSerializer(ListSummary.serializer()))
    }

    suspend fun createList(name: String): ListSummary = withContext(Dispatchers.IO) {
        mutate("lists.create", buildJsonObject { put("name", name) }, ListSummary.serializer())
    }

    suspend fun deleteList(listId: Int) = withContext(Dispatchers.IO) {
        mutateVoid("lists.delete", buildJsonObject { put("id", listId) })
    }

    suspend fun listEntries(listId: Int): List<Headword> = withContext(Dispatchers.IO) {
        query("lists.entries", buildJsonObject { put("id", listId) }, ListSerializer(Headword.serializer()))
    }

    /** The ids of the reader's lists that contain the word. */
    suspend fun listsContaining(entryId: Int): List<Int> = withContext(Dispatchers.IO) {
        query("lists.containing", buildJsonObject { put("entryId", entryId) }, ListSerializer(Int.serializer()))
    }

    suspend fun addToList(listId: Int, entryId: Int) = withContext(Dispatchers.IO) {
        mutateVoid("lists.add", buildJsonObject {
            put("listId", listId)
            put("entryId", entryId)
        })
    }

    suspend fun removeFromList(listId: Int, entryId: Int) = withContext(Dispatchers.IO) {
        mutateVoid("lists.remove", buildJsonObject {
            put("listId", listId)
            put("entryId", entryId)
        })
    }

    /** Reports a problem with a word to the administrators (signed-in readers only). */
    suspend fun createReport(entryId: Int, kind: String, message: String) = withContext(Dispatchers.IO) {
        mutateVoid("reports.create", buildJsonObject {
            put("entryId", entryId)
            put("kind", kind)
            put("message", message)
        })
    }

    suspend fun wanikaniStatus(): WaniKaniStatus = withContext(Dispatchers.IO) {
        query("integrations.status", JsonObject(emptyMap()), WaniKaniStatus.serializer())
    }

    /** Checks the token with WaniKani, stores it encrypted and syncs at once; returns the WaniKani username. */
    suspend fun wanikaniConnect(token: String): String = withContext(Dispatchers.IO) {
        mutate("integrations.connect", buildJsonObject { put("token", token) }, WaniKaniConnected.serializer()).username
    }

    /** Syncs WaniKani now (the server allows it every five minutes); returns the number of items. */
    suspend fun wanikaniSync(): Int = withContext(Dispatchers.IO) {
        mutate("integrations.syncNow", JsonObject(emptyMap()), WaniKaniSynced.serializer()).items
    }

    suspend fun wanikaniDisconnect() = withContext(Dispatchers.IO) {
        mutateVoid("integrations.disconnect", JsonObject(emptyMap()))
    }

    /** Signs in with email and password; the session cookie is kept for the next calls. */
    suspend fun signIn(email: String, password: String): String = withContext(Dispatchers.IO) {
        val body = buildJsonObject {
            put("email", email)
            put("password", password)
        }
        postAuth("sign-in/email", body)
    }

    suspend fun signUp(name: String, email: String, password: String): String = withContext(Dispatchers.IO) {
        val body = buildJsonObject {
            put("name", name)
            put("email", email)
            put("password", password)
        }
        postAuth("sign-up/email", body)
    }

    /** Ends the session on the server; the caller forgets the cookie. */
    suspend fun signOut() = withContext(Dispatchers.IO) {
        val request = authRequest("${serverUrl().trimEnd('/')}/api/auth/sign-out")
            .post("{}".toRequestBody(jsonType))
            .build()
        runCatching { client.newCall(request).execute().close() }
    }

    /** The signed-in account's profile, or null when there is no session (or the server cannot be reached). */
    suspend fun accountProfile(): AccountProfile? = withContext(Dispatchers.IO) {
        val request = authRequest("${serverUrl().trimEnd('/')}/api/auth/get-session").get().build()
        runCatching {
            client.newCall(request).execute().use { response ->
                val user = json.parseToJsonElement(response.body?.string().orEmpty()).jsonObject["user"]?.jsonObject
                    ?: return@use null
                fun text(key: String) = user[key]?.jsonPrimitive?.contentOrNull.orEmpty()
                val created = runCatching {
                    SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).parse(text("createdAt").take(19))?.time
                }.getOrNull()
                AccountProfile(text("name"), text("email"), text("role") == "admin", created)
            }
        }.getOrNull()
    }

    /** Returns the session cookie the server set on a successful sign-in or sign-up. */
    private fun postAuth(path: String, body: JsonObject): String {
        val request = authRequest("${serverUrl().trimEnd('/')}/api/auth/$path")
            .post(body.toString().toRequestBody(jsonType))
            .build()
        client.newCall(request).execute().use { response ->
            val text = response.body?.string().orEmpty()
            if (!response.isSuccessful) throw ApiException(authMessage(text, response.code))
            val cookie = response.headers("set-cookie")
                .firstOrNull { it.startsWith(SESSION_COOKIE) }
                ?.substringBefore(';')
                ?: throw ApiException("the server did not start a session")
            return cookie
        }
    }

    private fun authMessage(serverJson: String, code: Int): String {
        val message = Regex("\"message\":\"([^\"]*)\"").find(serverJson)?.groupValues?.get(1)
        return message ?: "sign-in failed (HTTP $code)"
    }

    /** A request to the auth endpoints: they check the Origin of POSTs, so it is the server's own. */
    private fun authRequest(url: String): Request.Builder {
        val builder = Request.Builder().url(url).header("Origin", originOf(serverUrl()))
        sessionCookie()?.let { builder.header("Cookie", it) }
        return builder
    }

    private fun <T> query(
        procedure: String,
        input: JsonObject,
        serializer: kotlinx.serialization.KSerializer<T>,
    ): T {
        val url = trpcQueryUrl(serverUrl(), procedure, input)
        val request = trpcRequest(url).get().build()
        return execute(request) { body -> decodeTrpcResponse(body, json, serializer) }
    }

    private fun <T> mutate(
        procedure: String,
        input: JsonObject,
        serializer: kotlinx.serialization.KSerializer<T>,
    ): T {
        val url = "${serverUrl().trimEnd('/')}/api/trpc/$procedure?batch=1"
        val request = trpcRequest(url)
            .post(trpcMutationBody(input).toRequestBody(jsonType))
            .build()
        return execute(request) { body -> decodeTrpcResponse(body, json, serializer) }
    }

    private fun mutateVoid(procedure: String, input: JsonObject) {
        val url = "${serverUrl().trimEnd('/')}/api/trpc/$procedure?batch=1"
        val request = trpcRequest(url)
            .post(trpcMutationBody(input).toRequestBody(jsonType))
            .build()
        execute(request) { body -> checkTrpcResponse(body, json) }
    }

    private fun trpcRequest(url: String): Request.Builder {
        val builder = Request.Builder().url(url).header("Origin", originOf(serverUrl()))
        sessionCookie()?.let { builder.header("Cookie", it) }
        return builder
    }

    private fun <T> execute(request: Request, read: (String) -> T): T {
        client.newCall(request).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (body.isEmpty()) throw ApiException("empty answer (HTTP ${response.code})")
            return read(body)
        }
    }

    companion object {
        const val SESSION_COOKIE = "better-auth.session_token="
    }
}
