package org.kakehashi.android.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import org.kakehashi.android.data.FuriganaSegment

/**
 * Japanese text whose kanji readings are hidden until the kanji is tapped, as on the website.
 * Each tapped kanji group shows its reading above it; tapping again hides it.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun TapRubyText(
    segments: List<FuriganaSegment>,
    fontSize: TextUnit,
    readingSize: TextUnit,
    fontFamily: FontFamily,
    tapLabel: String,
    modifier: Modifier = Modifier,
    fontWeight: FontWeight? = null,
) {
    var open by remember(segments) { mutableStateOf(setOf<Int>()) }
    FlowRow(modifier) {
        segments.forEachIndexed { i, segment ->
            val reading = segment.reading
            if (reading == null) {
                Text(segment.text, fontSize = fontSize, fontFamily = fontFamily, fontWeight = fontWeight)
            } else {
                Column(
                    Modifier.clickable(role = Role.Button, onClickLabel = tapLabel) {
                        open = if (i in open) open - i else open + i
                    },
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    if (i in open) {
                        Text(
                            reading,
                            fontSize = readingSize,
                            fontFamily = fontFamily,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    Text(segment.text, fontSize = fontSize, fontFamily = fontFamily, fontWeight = fontWeight)
                }
            }
        }
    }
}
