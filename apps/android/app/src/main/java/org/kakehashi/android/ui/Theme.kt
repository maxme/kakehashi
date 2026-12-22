package org.kakehashi.android.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color

/** The accent colours of a palette in one mode: the web app's --accent, --accent-2, --accent-3, --accent-soft. */
internal class Tone(val accent: Long, val accent2: Long, val accent3: Long, val soft: Long)

/** A colour palette of the web app (apps/web/src/app/globals.css), with its light and dark tones. */
internal class Palette(val key: String, val label: String, internal val light: Tone, internal val dark: Tone)

/** The palettes in the web app's order; "kikyo" is the default. Keep them in step with globals.css. */
internal val palettes: List<Palette> = listOf(
    Palette("matcha", "Matcha", Tone(0xFF3A6330, 0xFF8C8E58, 0xFFDCAB77, 0xFFDFE9D4), Tone(0xFF9BCF86, 0xFFB6B78A, 0xFFE0BD8A, 0xFF26331F)),
    Palette("sakura", "Sakura", Tone(0xFFB2336A, 0xFFF9B900, 0xFF551C68, 0xFFF6E0E8), Tone(0xFFF08DB5, 0xFFFFC84A, 0xFFB48AD0, 0xFF3D2630)),
    Palette("ai", "Indigo", Tone(0xFF373F68, 0xFF008EA5, 0xFFD6B8AA, 0xFFDFE6F6), Tone(0xFFAAB6F0, 0xFF5CCFE0, 0xFFE8D2C8, 0xFF1F2A48)),
    Palette("yuzu", "Yuzu", Tone(0xFF86621B, 0xFFB31831, 0xFFA2B2CD, 0xFFF6ECC4), Tone(0xFFF0CF6A, 0xFFF07A88, 0xFFA2B2CD, 0xFF3D3112)),
    Palette("sumi", "Sumi (gris)", Tone(0xFF001231, 0xFFA2B2CD, 0xFFC0C7C6, 0xFFE4E4E0), Tone(0xFFD6DCE0, 0xFF7F93AD, 0xFF5E6670, 0xFF2E2E2E)),
    Palette("kurenai", "Kurenai (cramoisi)", Tone(0xFFAD242F, 0xFFC0C7C6, 0xFFFFF3B2, 0xFFF6D2D6), Tone(0xFFF09082, 0xFFB8C0C0, 0xFFE6D98A, 0xFF4A2622)),
    Palette("kikyo", "Kikyō (campanule)", Tone(0xFF614498, 0xFFB4DAE9, 0xFFB7BC21, 0xFFE2DCF0), Tone(0xFFC0B8DB, 0xFF7FB6C9, 0xFFC8CE3A, 0xFF2D2640)),
    Palette("asagi", "Asagi (bleu clair)", Tone(0xFF00737C, 0xFFC37608, 0xFFD86310, 0xFFCDEEEE), Tone(0xFF6CC7E0, 0xFFE8A040, 0xFFF08A40, 0xFF173A3E)),
    Palette("tokiwa", "Tokiwa (vert éternel)", Tone(0xFF00733A, 0xFFC49007, 0xFF6C6037, 0xFFCFEEDB), Tone(0xFF7FD39A, 0xFFE8B43A, 0xFFB4AB78, 0xFF1F3B28)),
    Palette("kaki", "Kaki (orange kaki)", Tone(0xFFA24813, 0xFF3A9764, 0xFFFFE100, 0xFFF7DCCD), Tone(0xFFF1947C, 0xFF6FC38F, 0xFFFFE45A, 0xFF4D2A20)),
)

private fun schemeFor(tone: Tone, dark: Boolean): ColorScheme {
    val paper = if (dark) Color(0xFF14130F) else Color(0xFFF5F3EE)
    val surface = if (dark) Color(0xFF1D1C17) else Color(0xFFFFFEFB)
    val ink = if (dark) Color(0xFFEBE8DF) else Color(0xFF1E1C18)
    val muted = if (dark) Color(0xFFA39F92) else Color(0xFF6B675D)
    val line = if (dark) Color(0xFF33312A) else Color(0xFFDFDBD0)
    val soft = Color(tone.soft)
    val base = if (dark) {
        darkColorScheme(background = paper, surface = surface)
    } else {
        lightColorScheme(background = paper, surface = surface)
    }
    return base.copy(
        primary = Color(tone.accent),
        onPrimary = paper,
        secondary = Color(tone.accent2),
        onSecondary = ink,
        tertiary = Color(tone.accent3),
        primaryContainer = soft,
        onPrimaryContainer = Color(tone.accent),
        secondaryContainer = soft,
        onSecondaryContainer = Color(tone.accent),
        onBackground = ink,
        onSurface = ink,
        surfaceVariant = soft,
        onSurfaceVariant = muted,
        // Every Material container is set, or it keeps the mauve of the default scheme.
        surfaceTint = Color(tone.accent),
        surfaceBright = surface,
        surfaceDim = paper,
        surfaceContainerLowest = surface,
        surfaceContainerLow = surface,
        surfaceContainer = surface,
        surfaceContainerHigh = surface,
        surfaceContainerHighest = surface,
        // Field edges: 3:1 on the paper, as WCAG asks of controls. Cards keep the hairline.
        outline = Color(0xFF8C877A),
        outlineVariant = line,
        error = if (dark) Color(0xFFF29B91) else Color(0xFFB42318),
    )
}

/** Whether a theme mode ("light", "dark", or anything else for the system's choice) is dark now. */
@Composable
internal fun isDark(mode: String): Boolean = when (mode) {
    "dark" -> true
    "light" -> false
    else -> isSystemInDarkTheme()
}

/**
 * Theme mode: "light", "dark", or anything else for the system's choice. Palette: a key of [palettes].
 * The Japanese typefaces of words and of example sentences: keys of [japaneseFonts].
 */
@Composable
fun KakehashiTheme(
    mode: String,
    paletteKey: String,
    wordFont: String = "mincho",
    exampleFont: String = "gothic",
    content: @Composable () -> Unit,
) {
    val dark = isDark(mode)
    val palette = palettes.firstOrNull { it.key == paletteKey } ?: palettes.first { it.key == "kikyo" }
    MaterialTheme(colorScheme = schemeFor(if (dark) palette.dark else palette.light, dark)) {
        CompositionLocalProvider(
            LocalWordFont provides japaneseFontFamily(wordFont),
            LocalExampleFont provides japaneseFontFamily(exampleFont),
            content = content,
        )
    }
}
