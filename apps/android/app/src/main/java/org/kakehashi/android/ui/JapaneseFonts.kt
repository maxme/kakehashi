package org.kakehashi.android.ui

import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontLoadingStrategy
import org.kakehashi.android.R

/**
 * The Japanese typefaces of the web app's settings: Noto Serif JP (Mincho), Noto Sans JP (Gothic) and
 * Zen Maru Gothic (Maru), or the phone's own face ("system"). The three faces are bundled in res/font,
 * subset to ASCII, Latin-1, the kana and every JIS X 0208 character (levels 1 and 2, about 7,000
 * characters, about 9 MB together). Rarer kanji fall back to the phone's Japanese font.
 * Rebuilt by apps/android/scripts/build-japanese-fonts.sh from the Regular (400) builds of Fontsource
 * (SIL Open Font License).
 */
internal class JapaneseFont(val key: String, val label: String, val family: FontFamily)

internal val japaneseFonts: List<JapaneseFont> = listOf(
    // Async: the faces (3 MB or more each) load in the background instead of blocking the first frame; the phone's face shows until they are ready.
    JapaneseFont("mincho", "Serif (Mincho)", FontFamily(Font(R.font.noto_serif_jp, loadingStrategy = FontLoadingStrategy.Async))),
    JapaneseFont("gothic", "Sans-serif (Gothic)", FontFamily(Font(R.font.noto_sans_jp, loadingStrategy = FontLoadingStrategy.Async))),
    JapaneseFont("maru", "Arrondie (Maru)", FontFamily(Font(R.font.zen_maru_gothic, loadingStrategy = FontLoadingStrategy.Async))),
    JapaneseFont("system", "Système", FontFamily.Default),
)

/** The serif face of the interface's own Japanese (the seal, section names), whatever the reader's settings. */
internal val MINCHO: FontFamily = japaneseFonts.first { it.key == "mincho" }.family

/** The font of a key of [japaneseFonts]; the phone's own face for an unknown key. */
internal fun japaneseFontFamily(key: String): FontFamily =
    japaneseFonts.firstOrNull { it.key == key }?.family ?: FontFamily.Default

/** The typeface of words: headwords, readings, kanji of expressions. Set by the theme from the settings. */
internal val LocalWordFont = compositionLocalOf<FontFamily> { FontFamily.Default }

/** The typeface of Japanese example sentences. Set by the theme from the settings. */
internal val LocalExampleFont = compositionLocalOf<FontFamily> { FontFamily.Default }
