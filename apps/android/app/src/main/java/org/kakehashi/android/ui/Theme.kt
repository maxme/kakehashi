package org.kakehashi.android.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Matcha, the default colour theme of the web app (see apps/web/src/app/globals.css), in light and dark.
private val LightScheme: ColorScheme = lightColorScheme(
    primary = Color(0xFF3A6330),
    onPrimary = Color(0xFFF5F3EE),
    secondary = Color(0xFF8C8E58),
    background = Color(0xFFF5F3EE),
    onBackground = Color(0xFF1E1C18),
    surface = Color(0xFFFFFEFB),
    onSurface = Color(0xFF1E1C18),
    surfaceVariant = Color(0xFFDFE9D4),
    onSurfaceVariant = Color(0xFF6B675D),
)

private val DarkScheme: ColorScheme = darkColorScheme(
    primary = Color(0xFF9BCF86),
    onPrimary = Color(0xFF14130F),
    secondary = Color(0xFFB6B78A),
    background = Color(0xFF14130F),
    onBackground = Color(0xFFEBE8DF),
    surface = Color(0xFF1D1C17),
    onSurface = Color(0xFFEBE8DF),
    surfaceVariant = Color(0xFF26331F),
    onSurfaceVariant = Color(0xFFA39F92),
)

/** "light", "dark", or anything else for the system's choice. */
@Composable
fun KakehashiTheme(mode: String, content: @Composable () -> Unit) {
    val dark = when (mode) {
        "dark" -> true
        "light" -> false
        else -> isSystemInDarkTheme()
    }
    MaterialTheme(colorScheme = if (dark) DarkScheme else LightScheme, content = content)
}
