package org.kakehashi.android.ui

import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import org.kakehashi.android.R

/**
 * The Japanese typefaces of the web app's settings: Noto Serif JP (Mincho), Noto Sans JP (Gothic) and
 * Zen Maru Gothic (Maru), or the phone's own face ("system"). The three faces are bundled in res/font,
 * subset to the kana and the JIS X 0208 level-1 kanji (about 4 MB together, the glyphs Android's system
 * fallback would otherwise draw); rarer kanji fall back to the phone's Japanese font, as on the web.
 * Built from the Regular (400) instances of the Google Fonts releases (SIL Open Font License), with
 * `fontTools.varLib.instancer wght=400` then `pyftsubset --layout-features=kern,palt,vert,vrt2,locl,ccmp
 * --no-hinting` on the kana, the ASCII and Latin-1 letters, the Japanese punctuation and JIS X 0208 level 1.
 */
internal class JapaneseFont(val key: String, val label: String, val family: FontFamily)

internal val japaneseFonts: List<JapaneseFont> = listOf(
    JapaneseFont("mincho", "Serif (Mincho)", FontFamily(Font(R.font.noto_serif_jp))),
    JapaneseFont("gothic", "Sans-serif (Gothic)", FontFamily(Font(R.font.noto_sans_jp))),
    JapaneseFont("maru", "Arrondie (Maru)", FontFamily(Font(R.font.zen_maru_gothic))),
    JapaneseFont("system", "Système", FontFamily.Default),
)

/** The font of a key of [japaneseFonts]; the phone's own face for an unknown key. */
internal fun japaneseFontFamily(key: String): FontFamily =
    japaneseFonts.firstOrNull { it.key == key }?.family ?: FontFamily.Default

/** The typeface of words: headwords, readings, kanji of expressions. Set by the theme from the settings. */
internal val LocalWordFont = compositionLocalOf<FontFamily> { FontFamily.Default }

/** The typeface of Japanese example sentences. Set by the theme from the settings. */
internal val LocalExampleFont = compositionLocalOf<FontFamily> { FontFamily.Default }
