package org.kakehashi.android.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.TextUnit
import org.kakehashi.android.data.FuriganaSegment

/**
 * Japanese text with the reading of each kanji above it (furigana). It is one ordinary Text, so lines
 * wrap and screen readers read the sentence; the readings are drawn in the room left above each line.
 */
@Composable
internal fun RubyText(
    segments: List<FuriganaSegment>,
    fontSize: TextUnit,
    readingSize: TextUnit,
    fontFamily: FontFamily,
    modifier: Modifier = Modifier,
    fontWeight: FontWeight? = null,
) {
    val measurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val style = TextStyle(fontSize = readingSize, fontFamily = fontFamily, color = MaterialTheme.colorScheme.onSurfaceVariant)
    val readings = remember(segments, style, density) {
        segments.map { segment -> segment.reading?.let { measurer.measure(it, style, softWrap = false, maxLines = 1) } }
    }
    val text = remember(segments, readings, fontSize) {
        buildAnnotatedString {
            segments.forEachIndexed { i, segment ->
                // A reading wider than its kanji may hang over a kana, but not over the next reading.
                val besideReading = readings.getOrNull(i - 1) != null || readings.getOrNull(i + 1) != null
                val size = with(density) { fontSize.toPx() }
                val room = size * segment.text.length + if (besideReading) 0f else size / 2
                val missing = (readings[i]?.size?.width ?: 0) - room
                if (missing > 0) {
                    withStyle(SpanStyle(letterSpacing = with(density) { (missing / segment.text.length).toSp() })) { append(segment.text) }
                } else {
                    append(segment.text)
                }
            }
        }
    }
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    Text(
        text,
        fontSize = fontSize,
        fontFamily = fontFamily,
        fontWeight = fontWeight,
        style = TextStyle(
            lineHeight = (fontSize.value * 1.25f + readingSize.value * 1.25f).let { TextUnit(it, fontSize.type) },
            lineHeightStyle = LineHeightStyle(LineHeightStyle.Alignment.Bottom, LineHeightStyle.Trim.None),
        ),
        onTextLayout = { layout = it },
        modifier = modifier.drawBehind {
            val result = layout ?: return@drawBehind
            var start = 0
            segments.forEachIndexed { i, segment ->
                val reading = readings[i]
                if (reading != null && start + segment.text.length <= result.layoutInput.text.length) {
                    val line = result.getLineForOffset(start)
                    val last = (start until start + segment.text.length).last { result.getLineForOffset(it) == line }
                    val center = (result.getBoundingBox(start).left + result.getBoundingBox(last).right) / 2
                    // Lines are all as high, so each baseline is as far from its line's bottom as the first one.
                    val baseline = result.firstBaseline + result.getLineBottom(line) - result.getLineBottom(0)
                    val bottom = baseline - fontSize.toPx() * 0.92f
                    drawText(reading, topLeft = Offset(center - reading.size.width / 2f, bottom - reading.firstBaseline))
                }
                start += segment.text.length
            }
        },
    )
}
