package org.kakehashi.android.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// The web app's look (apps/web/src/components/ui.tsx and site-chrome.tsx), shared by every screen.

/** The pages the bar at the top opens. */
enum class BarPage { SEARCH, VOCABULARY, HISTORY, LISTS, SETTINGS }

/**
 * The only bar of the app, at the top. On the search page it has the seal and the name; on the others,
 * a back arrow, the page's title and the search icon. History, lists and settings are always one tap away.
 */
@Composable
internal fun KakehashiBar(
    title: String?,
    current: BarPage?,
    onBack: () -> Unit,
    onOpen: (BarPage) -> Unit,
) {
    Column(Modifier.statusBarsPadding()) {
        Row(
            Modifier.fillMaxWidth().height(52.dp).padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (title == null) {
                Seal(Modifier.padding(start = 12.dp, end = 10.dp))
                Text("架け橋", Modifier.weight(1f), fontSize = 20.sp, fontWeight = FontWeight.Bold, fontFamily = MINCHO)
            } else {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Retour")
                }
                Text(
                    title,
                    Modifier.weight(1f).semantics { heading() },
                    style = MaterialTheme.typography.titleMedium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                BarIcon(Icons.Default.Search, "Recherche", false) { onOpen(BarPage.SEARCH) }
            }
            BarIcon(AppIcons.Book, "Vocabulaire", current == BarPage.VOCABULARY) { onOpen(BarPage.VOCABULARY) }
            BarIcon(AppIcons.History, "Historique", current == BarPage.HISTORY) { onOpen(BarPage.HISTORY) }
            BarIcon(Icons.Default.Star, "Listes", current == BarPage.LISTS) { onOpen(BarPage.LISTS) }
            BarIcon(Icons.Default.Settings, "Réglages", current == BarPage.SETTINGS) { onOpen(BarPage.SETTINGS) }
        }
        TricolourRule(Modifier.fillMaxWidth().height(3.dp))
    }
}

@Composable
private fun BarIcon(icon: ImageVector, label: String, selected: Boolean, onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    IconButton(onClick = onClick) {
        Icon(icon, contentDescription = label, tint = if (selected) colors.primary else colors.onSurfaceVariant)
    }
}

/** The seal (hanko) with 橋, slightly turned as if stamped by hand. */
@Composable
private fun Seal(modifier: Modifier = Modifier) {
    Box(
        modifier.size(32.dp).rotate(-6f).background(MaterialTheme.colorScheme.primary, RoundedCornerShape(6.dp))
            .clearAndSetSemantics { },
        contentAlignment = Alignment.Center,
    ) {
        Text("橋", color = MaterialTheme.colorScheme.onPrimary, fontSize = 18.sp, fontWeight = FontWeight.Bold, fontFamily = MINCHO)
    }
}

/** The palette's three colours in one line: under the bar, and under a headword. */
@Composable
internal fun TricolourRule(modifier: Modifier = Modifier) {
    val colors = MaterialTheme.colorScheme
    Box(modifier.background(Brush.horizontalGradient(listOf(colors.primary, colors.secondary, colors.tertiary))))
}

/** The page's paper, with a soft wash of the palette at the top corners. */
@Composable
internal fun Modifier.paper(): Modifier {
    val colors = MaterialTheme.colorScheme
    return drawBehind {
        drawRect(colors.background)
        val radius = 320.dp.toPx()
        listOf(Offset(size.width * 0.12f, 0f) to colors.primary, Offset(size.width * 0.95f, 0f) to colors.tertiary).forEach { (center, tint) ->
            drawRect(Brush.radialGradient(listOf(tint.copy(alpha = 0.11f), Color.Transparent), center, radius))
        }
    }
}

/** A section heading: its Japanese name in serif, the French one beside it, and a rule that fades out. */
@Composable
internal fun SectionTitle(ja: String, title: String) {
    val colors = MaterialTheme.colorScheme
    Row(
        Modifier.fillMaxWidth().padding(top = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            ja,
            color = colors.primary,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = MINCHO,
            modifier = Modifier.clearAndSetSemantics { },
        )
        Text(
            title,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.sp,
            color = colors.onSurfaceVariant,
            modifier = Modifier.semantics { heading() },
        )
        Box(Modifier.weight(1f).height(1.dp).background(Brush.horizontalGradient(listOf(colors.outlineVariant, Color.Transparent))))
    }
}

/** A card of raised paper: a hairline edge and a light shadow. */
@Composable
internal fun PaperCard(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    val border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    val colors = CardDefaults.cardColors(MaterialTheme.colorScheme.surface, MaterialTheme.colorScheme.onSurface)
    val elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    if (onClick != null) {
        Card(onClick, modifier.fillMaxWidth(), shape = shape, colors = colors, border = border, elevation = elevation) { content() }
    } else {
        Card(modifier.fillMaxWidth(), shape = shape, colors = colors, border = border, elevation = elevation) { content() }
    }
}

/** A small rounded label, in the accent colour or neutral. */
@Composable
internal fun Badge(text: String, accent: Boolean = false, modifier: Modifier = Modifier) {
    val colors = MaterialTheme.colorScheme
    Text(
        text,
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.SemiBold,
        color = if (accent) colors.primary else colors.onSurfaceVariant,
        maxLines = 1,
        modifier = modifier
            .background(if (accent) colors.primaryContainer else colors.outlineVariant.copy(alpha = 0.6f), RoundedCornerShape(50))
            .padding(horizontal = 8.dp, vertical = 2.dp),
    )
}

/**
 * How common a word is and its JLPT level, as on the web: five bars for its rank in the frequency
 * lists, or "courant" when it is in none of them. Nothing beyond the 30 000 first words. The modifier
 * goes to each badge, to align it in its row.
 */
@Composable
internal fun WordBadges(rank: Int, jlpt: Int?, frequency: Int?, modifier: Modifier = Modifier) {
    if (jlpt != null) Badge("JLPT N$jlpt", modifier = modifier)
    val level = frequency?.let(::frequencyLevel)
    if (level != null) {
        if (level > 1) FrequencyBars(level, modifier)
    } else if (rank < 1000) {
        Badge("courant", accent = true, modifier = modifier)
    }
}

/** Five bars, filled up to the level (see frequencyLevel). */
@Composable
internal fun FrequencyBars(level: Int, modifier: Modifier = Modifier) {
    val colors = MaterialTheme.colorScheme
    val label = "Fréquence : ${FREQUENCY_LEVEL_LABELS[level - 1]}"
    Row(
        modifier.semantics { contentDescription = label },
        verticalAlignment = Alignment.Bottom,
        horizontalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        (1..5).forEach { n ->
            Box(
                Modifier.width(4.dp).height((4 + n * 2).dp)
                    .background(if (n <= level) colors.primary else colors.outlineVariant, RoundedCornerShape(1.dp)),
            )
        }
    }
}

/**
 * The decoration behind a word's or a kanji's heading: seigaiha waves that fade downwards, and one large
 * faint character. Give it the size of the heading (matchParentSize).
 */
@Composable
internal fun PaneOrnament(char: String, modifier: Modifier = Modifier) {
    val accent = MaterialTheme.colorScheme.primary
    Box(modifier.clipToBounds().clearAndSetSemantics { }) {
        Box(
            // Its own layer: each wave erases the ones behind it, then the whole fades out.
            Modifier.matchParentSize().graphicsLayer(alpha = 0.14f, compositingStrategy = CompositingStrategy.Offscreen).drawBehind {
                val unit = 1.dp.toPx()
                val stroke = Stroke(1.2f * unit)
                var row = 0
                var y = -10f * unit
                while (y < size.height + 20f * unit) {
                    var x = if (row % 2 == 0) 0f else 20f * unit
                    while (x < size.width + 20f * unit) {
                        val center = Offset(x, y)
                        drawCircle(Color.Black, 19f * unit, center, blendMode = BlendMode.Clear)
                        for (radius in listOf(19f, 14f, 9f, 4f)) drawCircle(accent, radius * unit, center, style = stroke)
                        x += 40f * unit
                    }
                    y += 10f * unit
                    row++
                }
                drawRect(Brush.verticalGradient(0f to Color.Black, 0.9f to Color.Transparent), blendMode = BlendMode.DstIn)
            },
        )
        Text(
            char,
            fontSize = 180.sp,
            lineHeight = 180.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = LocalWordFont.current,
            color = accent.copy(alpha = 0.08f),
            maxLines = 1,
            softWrap = false,
            modifier = Modifier.align(Alignment.TopEnd).padding(end = 8.dp),
        )
    }
}

/** Asks before something is deleted for good. */
@Composable
internal fun ConfirmDialog(title: String, text: String, confirm: String, onConfirm: () -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = { Text(text) },
        confirmButton = {
            TextButton(onClick = {
                onDismiss()
                onConfirm()
            }) { Text(confirm, color = MaterialTheme.colorScheme.error) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Annuler") } },
    )
}
