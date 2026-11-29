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

/**
 * The tRPC wire format of a single query, batched like the web app sends it:
 * GET /api/trpc/<procedure>?batch=1&input={"0":<input>}
 */
fun trpcQueryUrl(baseUrl: String, procedure: String, input: JsonObject): String {
    val wrapped = buildJsonObject { put("0", input) }.toString()
    val encoded = URLEncoder.encode(wrapped, "UTF-8")
    return "${baseUrl.trimEnd('/')}/api/trpc/$procedure?batch=1&input=$encoded"
}

/** Reads the data of the first answer of a batched tRPC response, or throws the error it carries. */
fun <T> decodeTrpcResponse(
    body: String,
    json: Json,
    serializer: DeserializationStrategy<T>,
): T {
    val answer = json.parseToJsonElement(body)
    val first = (answer as? JsonArray)?.firstOrNull()?.jsonObject
        ?: throw ApiException("unexpected answer from the server")
    first["error"]?.let { error ->
        val message = error.jsonObject["json"]?.jsonObject?.get("message")?.jsonPrimitive?.content
        throw ApiException(message ?: "the server returned an error")
    }
    val data = first["result"]?.jsonObject?.get("data")
        ?: throw ApiException("the answer has no data")
    return json.decodeFromJsonElement(serializer, data)
}
