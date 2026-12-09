package org.kakehashi.android.data

import kotlinx.serialization.DeserializationStrategy
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import java.net.URLEncoder

/** An error the API answered with (for example a missing word or a server problem). */
class ApiException(message: String) : Exception(message)

/** The server answered UNAUTHORIZED: the reader must sign in (again). */
class NotSignedInException : Exception("sign in to use your lists")

/**
 * The origin (scheme, host and port) of a server URL, which is what the Origin header carries: a server
 * under a path, such as https://menhiru.com/japanese/kakehashi, has the origin https://menhiru.com.
 */
fun originOf(baseUrl: String): String {
    val uri = java.net.URI(baseUrl.trim())
    return "${uri.scheme}://${uri.authority}"
}

/**
 * The tRPC wire format of a single query, batched like the web app sends it:
 * GET /api/trpc/<procedure>?batch=1&input={"0":<input>}
 */
fun trpcQueryUrl(baseUrl: String, procedure: String, input: JsonObject): String {
    val wrapped = buildJsonObject { put("0", input) }.toString()
    val encoded = URLEncoder.encode(wrapped, "UTF-8")
    return "${baseUrl.trimEnd('/')}/api/trpc/$procedure?batch=1&input=$encoded"
}

/** The first answer of a batched tRPC response, or the error it carries. */
private fun firstAnswer(body: String, json: Json): JsonObject {
    val answer = json.parseToJsonElement(body)
    val first = (answer as? JsonArray)?.firstOrNull()?.jsonObject
        ?: throw ApiException("unexpected answer from the server")
    first["error"]?.let { error ->
        val data = error.jsonObject["json"]?.jsonObject
        val code = data?.get("data")?.jsonObject?.get("code")?.jsonPrimitive?.content
        val message = data?.get("message")?.jsonPrimitive?.content
        if (code == "UNAUTHORIZED") throw NotSignedInException()
        throw ApiException(message ?: "the server returned an error")
    }
    return first
}

/** Reads the data of the first answer of a batched tRPC response, or throws the error it carries. */
fun <T> decodeTrpcResponse(
    body: String,
    json: Json,
    serializer: DeserializationStrategy<T>,
): T {
    val data = firstAnswer(body, json)["result"]?.jsonObject?.get("data")
        ?: throw ApiException("the answer has no data")
    return json.decodeFromJsonElement(serializer, data)
}

/** Checks a procedure that returns nothing (it throws on an error answer). */
fun checkTrpcResponse(body: String, json: Json) {
    firstAnswer(body, json)
}

/** The body of a tRPC mutation: the input under the batch key "0". */
fun trpcMutationBody(input: JsonObject): String = buildJsonObject { put("0", input) }.toString()
