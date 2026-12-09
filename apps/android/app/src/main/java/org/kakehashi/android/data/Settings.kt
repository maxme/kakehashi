package org.kakehashi.android.data

import android.content.Context

/** What the app remembers on the phone: the server, the reader's session on it, and the language. */
class ServerSettings(context: Context) {
    private val prefs = context.getSharedPreferences("kakehashi", Context.MODE_PRIVATE)

    /** The colour theme: "system", "light" or "dark" (the web app's toggle). */
    var themeMode: String
        get() = prefs.getString(KEY_THEME, "system") ?: "system"
        set(value) {
            putPreference(KEY_THEME, value)
        }

    /** The colour palette: a key of the web app's palettes ("matcha" by default). */
    var palette: String
        get() = prefs.getString(KEY_PALETTE, "matcha") ?: "matcha"
        set(value) {
            putPreference(KEY_PALETTE, value)
        }

    /** The Japanese typeface of words (headwords, readings): a key of the web app's fonts, "mincho" by default. */
    var wordFont: String
        get() = prefs.getString(KEY_WORD_FONT, "mincho") ?: "mincho"
        set(value) {
            putPreference(KEY_WORD_FONT, value)
        }

    /** The Japanese typeface of example sentences, "gothic" by default (the web app's defaults). */
    var exampleFont: String
        get() = prefs.getString(KEY_EXAMPLE_FONT, "gothic") ?: "gothic"
        set(value) {
            putPreference(KEY_EXAMPLE_FONT, value)
        }

    /** The gloss language of searches and word pages: "en" or "fr". */
    var glossLang: String
        get() = prefs.getString(KEY_LANG, "en") ?: "en"
        set(value) {
            putPreference(KEY_LANG, value)
        }

    var serverUrl: String
        get() = prefs.getString(KEY_SERVER, DEFAULT_URL) ?: DEFAULT_URL
        set(value) {
            prefs.edit().putString(KEY_SERVER, value.trim().trimEnd('/')).apply()
        }

    /** Called after a display preference changes on this phone (the account is then told). */
    var onPreferenceChanged: (() -> Unit)? = null

    private fun putPreference(key: String, value: String) {
        prefs.edit().putString(key, value).apply()
        onPreferenceChanged?.invoke()
    }

    /** The Better Auth session cookie ("name=value"), or null when signed out. */
    var sessionCookie: String?
        get() = prefs.getString(KEY_SESSION, null)
        set(value) {
            prefs.edit().putString(KEY_SESSION, value).apply()
        }

    var accountEmail: String?
        get() = prefs.getString(KEY_EMAIL, null)
        set(value) {
            prefs.edit().putString(KEY_EMAIL, value).apply()
        }

    companion object {
        /** The public site, where the reader's lists and history live. Set another server in Settings (for example the emulator's 10.0.2.2:3000). */
        const val DEFAULT_URL = "https://menhiru.com/japanese/kakehashi"
        private const val KEY_SERVER = "server_url"
        private const val KEY_SESSION = "session_cookie"
        private const val KEY_EMAIL = "account_email"
        private const val KEY_LANG = "gloss_lang"
        private const val KEY_THEME = "theme_mode"
        private const val KEY_PALETTE = "palette"
        private const val KEY_WORD_FONT = "jafont_word"
        private const val KEY_EXAMPLE_FONT = "jafont_example"
    }
}
