package org.kakehashi.android.ui

import android.graphics.Path
import android.graphics.PathMeasure
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.asComposePath
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.PathParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.ComponentNode
import org.kakehashi.android.data.KanjiDetail
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings

/** A kanji's page: its strokes drawn in order, meanings, readings, components and the words that use it. */
@Composable
fun KanjiScreen(
    dictionary: OfflineDictionary,
    literal: String,
    settings: ServerSettings,
    onOpenWord: (Int) -> Unit,
    onOpenKanji: (String) -> Unit,
) {
    val state by produceState<Result<KanjiDetail?>?>(null, literal) {
        value = runCatching { withContext(Dispatchers.IO) { dictionary.kanji(literal, settings.glossLang) } }
    }
    when (val result = state) {
        null -> CircularProgressIndicator(Modifier.padding(16.dp))
        else -> result.fold(
            onSuccess = { detail ->
                if (detail == null) {
                    Text("Ce kanji n'est pas dans le dictionnaire.", modifier = Modifier.padding(16.dp))
                } else {
                    KanjiContent(detail, dictionary, onOpenWord, onOpenKanji)
                }
            },
            onFailure = { Text("Impossible de charger ce kanji : ${it.message}", modifier = Modifier.padding(16.dp)) },
        )
    }
}

@Composable
private fun KanjiContent(
    detail: KanjiDetail,
    dictionary: OfflineDictionary,
    onOpenWord: (Int) -> Unit,
    onOpenKanji: (String) -> Unit,
) {
    val speak = rememberSpeak()
    // Comparing the strokes with every kanji takes a moment the first time, so it runs off the main thread.
    val similar by produceState(emptyList<String>(), detail.literal) {
        value = withContext(Dispatchers.IO) { dictionary.similarKanji(detail.literal) }
    }
    LazyColumn(
        Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Box {
                // To the edges of the screen, over the page's side margins.
                val bleed = Modifier.matchParentSize().layout { measurable, constraints ->
                    val margin = 16.dp.roundToPx()
                    val wide = measurable.measure(Constraints.fixed(constraints.maxWidth + 2 * margin, constraints.maxHeight))
                    layout(constraints.maxWidth, constraints.maxHeight) { wide.place(-margin, 0) }
                }
                PaneOrnament(detail.literal, bleed)
                Column(Modifier.fillMaxWidth().padding(vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Text(detail.literal, fontSize = 72.sp, fontWeight = FontWeight.Bold, fontFamily = LocalWordFont.current)
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(detail.meanings.joinToString(", "), style = MaterialTheme.typography.titleMedium)
                            val facts = listOfNotNull(
                                detail.jlpt?.let { "ancien JLPT $it" },
                                detail.grade?.let { "niveau scolaire $it" },
                                detail.frequency?.let { "n° $it en fréquence" },
                                detail.strokeCount?.let { "$it traits" },
                            )
                            if (facts.isNotEmpty()) {
                                Text(facts.joinToString(" · "), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                    TricolourRule(Modifier.size(64.dp, 4.dp))
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                PaperCard(Modifier.width(196.dp)) {
                    StrokeOrder(detail.strokes, detail.literal, Modifier.padding(8.dp).size(180.dp))
                }
                Text("Touchez le tracé pour le revoir", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        if (detail.strokes.size > 1) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    SectionTitle("筆順", "Trait par trait")
                    StrokeSteps(detail.strokes, detail.literal)
                }
            }
        }
        if (detail.onReadings.isNotEmpty() || detail.kunReadings.isNotEmpty() || detail.nanori.isNotEmpty()) {
            item {
                Column {
                    SectionTitle("読み", "Lectures")
                    ReadingRow("On", detail.onReadings, speak)
                    ReadingRow("Kun", detail.kunReadings, speak)
                    ReadingRow("Nanori", detail.nanori, speak)
                }
            }
        }
        if (detail.components.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    SectionTitle("部品", "Composants")
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        detail.components.forEach { component ->
                            FilterChip(selected = false, onClick = { onOpenKanji(component) }, label = { Text(component) })
                        }
                    }
                }
            }
        }
        detail.tree?.let { tree ->
            item { SectionTitle("構成", "Décomposition") }
            items(flattenTree(tree)) { (depth, node) ->
                // Only a character opens its page; the IDS operators (⿰, ⿱…) do not.
                val openable = node.element.length == 1 && node.element[0].code !in 0x2FF0..0x2FFF
                Row(
                    Modifier.padding(start = (depth * 20).dp)
                        .then(if (openable) Modifier.clickable { onOpenKanji(node.element) } else Modifier),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(node.element, fontSize = 20.sp)
                    node.original?.let { Text("= $it", style = MaterialTheme.typography.bodyMedium) }
                }
            }
        }
        if (similar.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    SectionTitle("類似", "Kanji ressemblants")
                    Text(
                        "par la forme des traits",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Row(
                        Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        similar.forEach { kanji ->
                            FilterChip(selected = false, onClick = { onOpenKanji(kanji) }, label = { Text(kanji, fontSize = 20.sp) })
                        }
                    }
                }
            }
        }
        if (detail.words.isNotEmpty()) {
            item { SectionTitle("単語", "Mots") }
            items(detail.words, key = { it.id }) { result ->
                ResultCard(result, onClick = { onOpenWord(result.id) })
            }
        }
    }
}

/**
 * One kind of reading: each is tapped to hear it. Okurigana (た.べる) are written in muted colour after the dot.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ReadingRow(label: String, readings: List<String>, speak: (String) -> Unit) {
    if (readings.isEmpty()) return
    val muted = MaterialTheme.colorScheme.onSurfaceVariant
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(label, style = MaterialTheme.typography.bodyMedium, color = muted, modifier = Modifier.width(64.dp))
        FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            readings.forEach { reading ->
                val (stem, okurigana) = reading.split(".", limit = 2).let { it[0] to it.getOrNull(1) }
                Box(
                    Modifier.defaultMinSize(48.dp, 48.dp)
                        .clickable(onClickLabel = "Écouter") { speak(reading.replace(Regex("[.-]"), "")) }
                        .padding(horizontal = 6.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        buildAnnotatedString {
                            append(stem)
                            if (okurigana != null) withStyle(SpanStyle(color = muted)) { append(okurigana) }
                        },
                        fontSize = 18.sp,
                    )
                }
            }
        }
    }
}

/**
 * The strokes of a kanji, drawn one after another from the KanjiVG paths (109 units wide). Tapping
 * the drawing plays it again.
 */
@Composable
internal fun StrokeOrder(strokes: List<String>, literal: String, modifier: Modifier) {
    val paths = remember(literal) { strokes.map { PathParser.createPathFromPathData(it) } }
    val progress = remember(literal) { Animatable(0f) }
    var replay by remember(literal) { mutableStateOf(0) }
    LaunchedEffect(literal, replay) {
        progress.snapTo(0f)
        if (paths.isNotEmpty()) {
            progress.animateTo(paths.size.toFloat(), tween(durationMillis = paths.size * 450, easing = LinearEasing))
        }
    }
    val ink = MaterialTheme.colorScheme.onSurface
    Canvas(modifier.clickable { replay++ }) {
        scale(size.width / 109f, pivot = Offset.Zero) {
            val done = progress.value.toInt()
            val fraction = progress.value - done
            paths.forEachIndexed { index, path ->
                val part: Path? = when {
                    index < done -> path
                    index == done && fraction > 0f -> partOf(path, fraction)
                    else -> null
                }
                if (part != null) {
                    drawPath(
                        part.asComposePath(),
                        color = ink,
                        style = Stroke(width = 4f, cap = StrokeCap.Round, join = StrokeJoin.Round),
                    )
                }
            }
        }
    }
}

/**
 * One small picture per stroke: picture n shows the first n strokes, the last one in ink and the earlier
 * ones in grey. Rows of four.
 */
@Composable
internal fun StrokeSteps(strokes: List<String>, literal: String) {
    val paths = remember(literal) { strokes.map { PathParser.createPathFromPathData(it) } }
    val ink = MaterialTheme.colorScheme.onSurface
    val grey = MaterialTheme.colorScheme.outlineVariant
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        paths.indices.chunked(4).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                row.forEach { step ->
                    Canvas(Modifier.size(72.dp)) {
                        scale(size.width / 109f, pivot = Offset.Zero) {
                            for (earlier in 0 until step) {
                                drawPath(
                                    paths[earlier].asComposePath(),
                                    color = grey,
                                    style = Stroke(width = 5f, cap = StrokeCap.Round, join = StrokeJoin.Round),
                                )
                            }
                            drawPath(
                                paths[step].asComposePath(),
                                color = ink,
                                style = Stroke(width = 5f, cap = StrokeCap.Round, join = StrokeJoin.Round),
                            )
                        }
                    }
                }
            }
        }
    }
}

/** The nodes of a decomposition in reading order, each with its depth (0 for the kanji itself). */
private fun flattenTree(node: ComponentNode, depth: Int = 0): List<Pair<Int, ComponentNode>> =
    listOf(depth to node) + node.children.flatMap { flattenTree(it, depth + 1) }

/** The first part of a path, as long as the fraction of its length (for a stroke being drawn). */
private fun partOf(path: Path, fraction: Float): Path {
    val measure = PathMeasure(path, false)
    val part = Path()
    measure.getSegment(0f, measure.length * fraction, part, true)
    return part
}
