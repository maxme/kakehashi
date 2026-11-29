package org.kakehashi.android.data

import android.content.Context

/** The server the app talks to, remembered on the phone. The default reaches a server on the host
 *  computer from the Android emulator (10.0.2.2 is the host's loopback). */
class ServerSettings(context: Context) {
    private val prefs = context.getSharedPreferences("kakehashi", Context.MODE_PRIVATE)

    var serverUrl: String
        get() = prefs.getString(KEY, DEFAULT_URL) ?: DEFAULT_URL
        set(value) {
            prefs.edit().putString(KEY, value.trim().trimEnd('/')).apply()
        }

    companion object {
        const val DEFAULT_URL = "http://10.0.2.2:3000"
        private const val KEY = "server_url"
    }
}
