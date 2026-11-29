package org.kakehashi.android.data

import android.content.Context

/** What the app remembers on the phone: the server, and the reader's session on it. */
class ServerSettings(context: Context) {
    private val prefs = context.getSharedPreferences("kakehashi", Context.MODE_PRIVATE)

    var serverUrl: String
        get() = prefs.getString(KEY_SERVER, DEFAULT_URL) ?: DEFAULT_URL
        set(value) {
            prefs.edit().putString(KEY_SERVER, value.trim().trimEnd('/')).apply()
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
        /** 10.0.2.2 is the host computer's loopback, as seen from the Android emulator. */
        const val DEFAULT_URL = "http://10.0.2.2:3000"
        private const val KEY_SERVER = "server_url"
        private const val KEY_SESSION = "session_cookie"
        private const val KEY_EMAIL = "account_email"
    }
}
