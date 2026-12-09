package org.kakehashi.android.data

/** The display preferences as the account keeps them: the same keys as the web app's preferences. */
private fun ServerSettings.preferenceValues(): Map<String, String> = mapOf(
    "themeMode" to themeMode,
    "palette" to palette,
    "wordFont" to wordFont,
    "exampleFont" to exampleFont,
    "glossLang" to glossLang,
)

/**
 * Brings the account's display preferences onto the phone, when signed in. An account that has saved
 * some keeps them (they win over this phone's); an account with none gets this phone's, as the lists do at
 * sign-in. Best effort: the phone's values stand if the server cannot be reached.
 */
suspend fun KakehashiApi.loadPreferences(settings: ServerSettings) {
    if (settings.sessionCookie == null) return
    val remote = preferences()
    if (remote.isEmpty()) {
        savePreferences(settings.preferenceValues())
        return
    }
    remote["themeMode"]?.let { settings.themeMode = it }
    remote["palette"]?.let { settings.palette = it }
    remote["wordFont"]?.let { settings.wordFont = it }
    remote["exampleFont"]?.let { settings.exampleFont = it }
    remote["glossLang"]?.let { settings.glossLang = it }
}

/** Saves this phone's display preferences on the account, when signed in (best effort). */
suspend fun KakehashiApi.pushPreferences(settings: ServerSettings) {
    if (settings.sessionCookie == null) return
    runCatching { savePreferences(settings.preferenceValues()) }
}
