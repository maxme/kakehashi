package org.kakehashi.android.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Matcha, the default colour theme of the web app (see apps/web/src/app/globals.css).
private val Accent = Color(0xFF3A6330)
private val AccentSoft = Color(0xFFDFE9D4)
private val Paper = Color(0xFFF5F3EE)
private val Surface = Color(0xFFFFFEFB)
private val Ink = Color(0xFF1E1C18)
private val Muted = Color(0xFF6B675D)

private val Scheme = lightColorScheme(
    primary = Accent,
    onPrimary = Paper,
    secondary = Color(0xFF8C8E58),
    background = Paper,
    onBackground = Ink,
    surface = Surface,
    onSurface = Ink,
    surfaceVariant = AccentSoft,
    onSurfaceVariant = Muted,
)

@Composable
fun KakehashiTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = Scheme, content = content)
}
