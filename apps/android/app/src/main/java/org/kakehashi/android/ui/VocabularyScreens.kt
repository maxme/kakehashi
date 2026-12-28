package org.kakehashi.android.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings

/** The Explorer index: the themes, each a page to read like a book. */
@Composable
fun VocabularyScreen(lang: String, onOpenTheme: (String) -> Unit) {
    val t = if (lang == "fr") argotCopyFr else argotCopyEn
    val colors = MaterialTheme.colorScheme
    LazyColumn(
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("語彙", fontFamily = MINCHO, fontSize = 32.sp, fontWeight = FontWeight.Bold, color = colors.primary)
            Text(t.indexTitle, style = MaterialTheme.typography.headlineSmall)
            Text(t.indexIntro, style = MaterialTheme.typography.bodyMedium, color = colors.onSurfaceVariant)
        }
        items(argotThemes, key = { it.slug }) { theme ->
            Column(
                Modifier.fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .border(1.dp, colors.outlineVariant, RoundedCornerShape(16.dp))
                    .background(colors.surface)
                    .clickable { onOpenTheme(theme.slug) }
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(theme.heading, fontFamily = MINCHO, fontSize = 26.sp, fontWeight = FontWeight.Bold, color = colors.primary)
                Text(if (lang == "fr") theme.titleFr else theme.titleEn, style = MaterialTheme.typography.titleMedium)
                Text(
                    if (lang == "fr") theme.descriptionFr else theme.descriptionEn,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                )
                Text(t.wordCount(theme.words.size), style = MaterialTheme.typography.labelSmall, color = colors.onSurfaceVariant)
            }
        }
    }
}

/** The entry of a word: the best-ranked result with its written form or its reading (both are tried). */
private fun entryIdFor(dictionary: OfflineDictionary, word: String, reading: String, lang: String): Int? {
    val forms = listOf(word, reading)
    for (query in listOf(reading, word)) {
        val match = dictionary.search(query, lang).firstOrNull { r ->
            forms.any { f -> f in r.kanji || f in r.readings }
        }
        if (match != null) return match.id
    }
    return null
}

/** The argot list, one page of chapters at a time, as on the website. */
@Composable
internal fun ThemeScreen(
    theme: ArgotTheme,
    dictionary: OfflineDictionary,
    store: LocalStore,
    api: KakehashiApi,
    settings: ServerSettings,
    lang: String,
    onOpenWord: (Int) -> Unit,
    onOpenSearch: (String) -> Unit,
) {
    val t = if (lang == "fr") argotCopyFr else argotCopyEn
    var page by rememberSaveable { mutableStateOf(1) }
    var showReadings by rememberSaveable { mutableStateOf(true) }
    val chapterIds = theme.pages.getOrElse(page - 1) { theme.pages.first() }
    val pageWords = theme.words.withIndex().filter { it.value.chapter in chapterIds }
    val entryIds by produceState<Map<Int, Int?>>(emptyMap(), page, lang) {
        value = withContext(Dispatchers.IO) {
            pageWords.associate { (i, w) -> i to entryIdFor(dictionary, w.word, w.reading, lang) }
        }
    }
    val colors = MaterialTheme.colorScheme

    LazyColumn(
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
    ) {
        item {
            Row(
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    "${theme.heading} · ${t.wordCount(theme.words.size)}",
                    style = MaterialTheme.typography.labelMedium,
                    color = colors.onSurfaceVariant,
                    modifier = Modifier.weight(1f),
                )
                TextButton(onClick = { showReadings = !showReadings }) {
                    Text(if (showReadings) t.hideReadings else t.showReadings)
                }
            }
        }
        chapterIds.forEach { cid ->
            val chapter = theme.chapters.first { it.id == cid }
            item(key = "chapter-$cid") {
                Column(Modifier.fillMaxWidth().padding(top = 16.dp, bottom = 4.dp)) {
                    Text(
                        "${t.chapter} ${chapter.id}".uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                    )
                    Text(
                        if (lang == "fr") chapter.titleFr else chapter.titleEn,
                        style = MaterialTheme.typography.titleLarge,
                    )
                    Text(
                        if (lang == "fr") chapter.introFr else chapter.introEn,
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant,
                    )
                }
            }
            items(pageWords.filter { it.value.chapter == cid }, key = { it.index }) { (i, w) ->
                ArgotWordRow(
                    word = w,
                    lang = lang,
                    t = t,
                    showReadings = showReadings,
                    entryId = entryIds[i],
                    store = store,
                    api = api,
                    settings = settings,
                    onOpenWord = onOpenWord,
                    onOpenSearch = onOpenSearch,
                )
            }
        }
        item {
            Row(
                Modifier.fillMaxWidth().padding(top = 16.dp),
                horizontalArrangement = Arrangement.Center,
            ) {
                theme.pages.indices.forEach { index ->
                    val n = index + 1
                    TextButton(onClick = { page = n }) {
                        Text(
                            "$n",
                            fontWeight = if (n == page) FontWeight.Bold else FontWeight.Normal,
                            color = if (n == page) colors.primary else colors.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ArgotWordRow(
    word: ArgotWord,
    lang: String,
    t: ArgotCopy,
    showReadings: Boolean,
    entryId: Int?,
    store: LocalStore,
    api: KakehashiApi,
    settings: ServerSettings,
    onOpenWord: (Int) -> Unit,
    onOpenSearch: (String) -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    val text = if (lang == "fr") word.fr else word.en
    Row(
        Modifier.fillMaxWidth().padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Column(Modifier.width(96.dp)) {
            TapRubyText(
                word.wordSegments,
                fontSize = 20.sp,
                readingSize = 9.sp,
                fontFamily = MINCHO,
                tapLabel = t.kanjiReading,
                fontWeight = FontWeight.Bold,
            )
            if (showReadings) {
                Text(word.reading, style = MaterialTheme.typography.bodySmall, color = colors.onSurfaceVariant)
            }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text.meaning,
                    Modifier.weight(1f),
                    color = colors.primary,
                    fontWeight = FontWeight.SemiBold,
                )
                IconButton(
                    onClick = { if (entryId != null) onOpenWord(entryId) else onOpenSearch(word.reading) },
                ) {
                    Icon(AppIcons.Book, contentDescription = t.seeDictionary, tint = colors.onSurfaceVariant)
                }
                if (entryId != null) {
                    SaveToListsButton(store, api, settings, entryId, compact = true)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                word.registers.forEach { key ->
                    Box(
                        Modifier.border(1.dp, colors.outlineVariant, RoundedCornerShape(50))
                            .padding(horizontal = 8.dp, vertical = 1.dp),
                    ) {
                        Text(registerLabel(key, lang), style = MaterialTheme.typography.labelSmall, color = colors.onSurfaceVariant)
                    }
                }
            }
            Text(text.note, style = MaterialTheme.typography.bodyMedium, color = colors.onSurface.copy(alpha = 0.8f))
            Column(
                Modifier.fillMaxWidth().padding(start = 2.dp),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                TapRubyText(
                    word.exampleSegments,
                    fontSize = 16.sp,
                    readingSize = 9.sp,
                    fontFamily = MINCHO,
                    tapLabel = t.kanjiReading,
                )
                Text(text.example[1], style = MaterialTheme.typography.bodySmall, color = colors.onSurfaceVariant)
            }
        }
    }
}
