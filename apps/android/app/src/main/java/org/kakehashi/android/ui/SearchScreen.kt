package org.kakehashi.android.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.kakehashi.android.data.compareQuerySides
import org.kakehashi.android.data.Kana
import org.kakehashi.android.data.SearchFilter
import org.kakehashi.android.data.SearchSort
import org.kakehashi.android.data.sortResults
import org.kakehashi.android.data.parseFilterWords
import org.kakehashi.android.data.Headword
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.SearchResult

/**
 * Search state, entirely on the phone. The results follow the typing; Enter also records the search
 * in the local history (typing alone does not).
 */
class SearchViewModel(
    private val dictionary: OfflineDictionary,
    private val store: LocalStore,
    private val lang: () -> String,
) : ViewModel() {
    private val _results = MutableStateFlow<List<SearchResult>>(emptyList())
    val results: StateFlow<List<SearchResult>> = _results.asStateFlow()
    private val _sort = MutableStateFlow(SearchSort.RELEVANCE)
    val sort: StateFlow<SearchSort> = _sort.asStateFlow()
    private var lastQuery = ""
    // The results shown: the first page, then one more page each time "Afficher plus" is pressed.
    private var shown = PAGE_SIZE
    private val _hasMore = MutableStateFlow(false)
    val hasMore: StateFlow<Boolean> = _hasMore.asStateFlow()
    // Changes when a new list starts (a new query or another order), so that the screen goes back to its top.
    private val _listStart = MutableStateFlow(0)
    val listStart: StateFlow<Int> = _listStart.asStateFlow()
    private val _loading = MutableStateFlow(false)
    val loading: StateFlow<Boolean> = _loading.asStateFlow()
    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    /** The searches kept on this phone, newest first, shown before a query. */
    suspend fun recentSearches(limit: Int): List<String> = withContext(Dispatchers.IO) {
        store.history(limit).map { it.query }.distinct()
    }

    /** The first words of the default list, most recently added first, shown before a query. */
    suspend fun savedWords(limit: Int): List<Headword> = withContext(Dispatchers.IO) {
        val lists = store.lists()
        val list = lists.firstOrNull { it.isDefault } ?: lists.firstOrNull() ?: return@withContext emptyList()
        dictionary.headwords(store.entryIds(list.id).take(limit), lang())
    }

    /**
     * Runs the search on the text of the query; its "#tag" words are the filters, which keep the
     * results with all of them. `record` adds the query to the history (Enter does, typing does not).
     */
    suspend fun search(query: String, record: Boolean = true) {
        val (text, filters) = parseFilterWords(query)
        if (query != lastQuery) {
            shown = PAGE_SIZE
            _listStart.value++
        }
        lastQuery = query
        if (text.isEmpty() && filters.isEmpty()) {
            _results.value = emptyList()
            _hasMore.value = false
            return
        }
        _loading.value = true
        _error.value = null
        try {
            val language = lang()
            val sort = _sort.value
            // One word more than the page shows tells whether there are more to show.
            val wanted = shown + 1
            val found = withContext(Dispatchers.IO) {
                if (record) store.recordSearch(query.trim(), language)
                if (text.isEmpty()) return@withContext sortResults(dictionary.byFilters(filters, language, limit = wanted), sort)
                // With filters, or another order than relevance, look at more words first: a filter keeps
                // only some of them, and the order is applied to the words found, not to the first 30 only.
                val pool = if (filters.isEmpty() && sort == SearchSort.RELEVANCE) wanted else maxOf(300, wanted)
                val matches = dictionary.search(text, language, limit = pool)
                sortResults(dictionary.withFilters(matches, filters), sort)
            }
            _hasMore.value = found.size > shown
            _results.value = found.take(shown)
        } catch (e: Exception) {
            _error.value = e.message ?: "search failed"
        } finally {
            _loading.value = false
        }
    }

    /** Orders the current results by [sort] (Enter or typing is not needed: the same search runs again). */
    suspend fun changeSort(sort: SearchSort) {
        _sort.value = sort
        _listStart.value++
        search(lastQuery, record = false)
    }

    /** "Afficher plus": the next page of the same search. */
    suspend fun loadMore() {
        shown += PAGE_SIZE
        search(lastQuery, record = false)
    }

}

/** Results per page. */
private const val PAGE_SIZE = 30

/** Recent searches and saved words shown before a query: as many as the examples. */
private const val PERSONAL_COUNT = 4

/** Example searches, common words typed as a reader types them, with what each one shows. One per kind is drawn per visit, never two of a kind; no English words, as the screen is in French. */
private val SEARCH_EXAMPLES = listOf(
    "neko" to "romaji",
    "mizu" to "romaji",
    "arigatou" to "romaji",
    "たべる" to "hiragana",
    "みず" to "hiragana",
    "がっこう" to "hiragana",
    "学校" to "kanji",
    "電車" to "kanji",
    "日本語" to "kanji",
    "食べなかった" to "forme conjuguée",
    "行きたい" to "forme conjuguée",
    "konichiwa" to "orthographe approchée",
    "tōkyō" to "macrons",
    "chat" to "français",
    "maison" to "français",
    "eau" to "français",
)

/** The web's guide to the search (apps/web i18n, guide*), shown under the examples. */
private val GUIDE = listOf(
    "Tapez ce que vous voulez :" to "rōmaji, hiragana, katakana, kanji, ou un mot en anglais ou en français.",
    "Les formes conjuguées et les fautes de frappe passent :" to "食べなかった trouve 食べる, konichiwa trouve こんにちは.",
    "Touchez un kanji" to "pour voir son sens, ses lectures, l'ordre des traits et ses composants.",
    "Sens en français :" to "choisissez Français sur la fiche du mot.",
)

@Composable
fun SearchScreen(
    viewModel: SearchViewModel,
    initialQuery: String,
    onOpenWord: (Int) -> Unit,
    onOpenKanji: (String) -> Unit,
    onCompare: (String, String) -> Unit,
    modifier: Modifier = Modifier,
) {
    // Saved, not remembered: coming back from a word (the entry is recomposed) keeps the typed query.
    var query by rememberSaveable { mutableStateOf(initialQuery) }
    val results by viewModel.results.collectAsState()
    val hasMore by viewModel.hasMore.collectAsState()
    val listStart by viewModel.listStart.collectAsState()
    val sort by viewModel.sort.collectAsState()
    val loading by viewModel.loading.collectAsState()
    val error by viewModel.error.collectAsState()
    val scope = rememberCoroutineScope()
    val listState = rememberLazyListState()
    val examples = remember { SEARCH_EXAMPLES.groupBy { it.second }.values.map { it.random() }.shuffled().take(4) }
    var recent by remember { mutableStateOf<List<String>>(emptyList()) }
    var saved by remember { mutableStateOf<List<Headword>>(emptyList()) }
    // The first frame shows the search field alone; the filters and the lists below follow on the next frame.
    var ready by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        withFrameNanos { }
        ready = true
    }
    // The visitor's own searches and words are read again each time the query is cleared.
    LaunchedEffect(query.isBlank()) {
        if (query.isBlank()) {
            recent = viewModel.recentSearches(PERSONAL_COUNT)
            saved = viewModel.savedWords(PERSONAL_COUNT)
        }
    }

    // A new list starts at its top: the scroll of the previous results must not hide the first word.
    LaunchedEffect(listStart) { listState.scrollToItem(0) }
    // A query given from the history runs at once, as if it had been typed and entered.
    LaunchedEffect(initialQuery) {
        if (initialQuery.isNotBlank()) viewModel.search(initialQuery)
    }
    // On a phone the results follow the typing: a short pause, then the words that match appear.
    LaunchedEffect(query) {
        delay(250)
        viewModel.search(query, record = false)
    }

    Column(modifier.fillMaxSize().padding(16.dp)) {
        // The hiragana the romaji reads as, in grey at the right end of the field (only when it converts cleanly).
        val hint = Kana.hiraganaHint(parseFilterWords(query).first)
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            placeholder = { Text("neko, ねこ, 猫, cat…") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            shape = RoundedCornerShape(50),
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = MaterialTheme.colorScheme.surface,
                unfocusedContainerColor = MaterialTheme.colorScheme.surface,
            ),
            suffix = if (hint != null) {
                { Text(hint, fontSize = 16.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.copyOnLongPress(hint)) }
            } else {
                null
            },
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            // Enter searches at once and keeps the query in the history; typing searches after a short pause (below).
            keyboardActions = KeyboardActions(onSearch = {
                val sides = compareQuerySides(query)
                if (sides != null) onCompare(sides.first, sides.second) else scope.launch { viewModel.search(query) }
            }),
        )
        val filters = parseFilterWords(query).second
        if (ready) Row(
            Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            SearchFilter.entries.forEach { filter ->
                FilterChip(
                    selected = filter in filters,
                    onClick = {
                        // As on the web, the filter is a hashtag in the query: added, or taken out when there.
                        val (text, current) = parseFilterWords(query)
                        val next = if (filter in current) current - filter else current + filter
                        query = (listOf(text) + next.map { "#${it.tag}" }).filter { it.isNotEmpty() }.joinToString(" ") + " "
                    },
                    label = { Text(filter.label) },
                )
            }
        }
        Row(
            Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
        Text(
            text = when {
                loading -> "Recherche…"
                error != null -> error ?: ""
                results.isEmpty() && query.isNotBlank() && !loading ->
                    "Rien trouvé. Essayez la forme du dictionnaire (食べる et non 食べた), ou une autre orthographe."
                results.isNotEmpty() && hasMore -> "${results.size} premiers résultats"
                results.isNotEmpty() -> "${results.size} résultats"
                else -> "Tapez un mot pour voir les résultats."
            },
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.weight(1f),
        )
        if (results.size > 1) SortMenu(sort) { scope.launch { viewModel.changeSort(it) } }
        }
        if (loading) CircularProgressIndicator(Modifier.padding(8.dp))
        if (ready && query.isBlank() && !loading) {
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
                if (recent.isNotEmpty()) {
                    SectionTitle("最近", "Recherches récentes")
                    recent.forEach { past ->
                        Row(
                            Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable {
                                query = past
                                scope.launch { viewModel.search(past) }
                            },
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(past, fontSize = 18.sp, fontWeight = FontWeight.Medium, fontFamily = LocalWordFont.current)
                        }
                    }
                }
                if (saved.isNotEmpty()) {
                    SectionTitle("保存", "Mots enregistrés")
                    saved.forEach { word ->
                        Row(
                            Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable { onOpenWord(word.entryId) },
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(word.kanji ?: word.reading, fontSize = 18.sp, fontWeight = FontWeight.Medium, fontFamily = LocalWordFont.current)
                            word.gloss?.let {
                                Text(
                                    it,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(start = 12.dp).weight(1f),
                                )
                            }
                        }
                    }
                }
                SectionTitle("例", "Essayez une recherche")
                examples.forEach { (example, note) ->
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable {
                            query = example
                            scope.launch { viewModel.search(example) }
                        },
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(example, fontSize = 18.sp, fontWeight = FontWeight.Medium, fontFamily = LocalWordFont.current)
                        Text(note, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                // The web's guide, under the examples.
                SectionTitle("案内", "Guide")
                Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    GUIDE.forEach { (lead, text) ->
                        Column {
                            Text(lead, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
                            Text(text, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
        // Nothing found: the searches that may find something, as on the web.
        if (results.isEmpty() && query.isNotBlank() && !loading && error == null) {
            val (textOnly, activeFilters) = parseFilterWords(query)
            val kanjis = query.filter { it.code in 0x4E00..0x9FFF }.toSet().toList()
            Column(Modifier.padding(vertical = 8.dp)) {
                Text("Vous pouvez aussi :", style = MaterialTheme.typography.bodyMedium)
                if (activeFilters.isNotEmpty()) {
                    TextButton(onClick = {
                        query = textOnly
                        scope.launch { viewModel.search(textOnly) }
                    }) { Text("Rechercher sans les filtres") }
                }
                if (kanjis.isNotEmpty()) {
                    Text("Voir chaque kanji de la recherche", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        kanjis.forEach { kanji ->
                            FilterChip(selected = false, onClick = { onOpenKanji(kanji.toString()) }, label = { Text(kanji.toString(), fontSize = 20.sp) })
                        }
                    }
                }
            }
        }
        if (query.isNotBlank() || loading) LazyColumn(Modifier.weight(1f), state = listState, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(results, key = { it.id }) { result ->
                ResultCard(result, query = query, onClick = { onOpenWord(result.id) })
            }
            if (hasMore && !loading) {
                item {
                    TextButton(onClick = { scope.launch { viewModel.loadMore() } }, modifier = Modifier.fillMaxWidth()) {
                        Text("Afficher $PAGE_SIZE résultats de plus")
                    }
                }
            }
        }
    }
}

/** "Trier par" at the end of the results line: the order of the words, as on the web. */
@Composable
private fun SortMenu(sort: SearchSort, onSelect: (SearchSort) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        TextButton(onClick = { open = true }) { Text("Trier par : ${sort.label} ▾") }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            SearchSort.entries.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option.label) },
                    onClick = {
                        open = false
                        onSelect(option)
                    },
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun ResultCard(result: SearchResult, query: String = "", onClick: () -> Unit) {
    val headword = result.kanji.firstOrNull() ?: result.readings.firstOrNull() ?: ""
    val reading = if (result.kanji.isNotEmpty()) result.readings.firstOrNull() else null
    PaperCard(onClick = onClick) {
        Column(Modifier.padding(12.dp)) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    headword,
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = LocalWordFont.current,
                    modifier = Modifier.align(Alignment.CenterVertically).copyOnLongPress(headword, onClick),
                )
                if (reading != null) {
                    Text(
                        reading,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        fontFamily = LocalWordFont.current,
                        modifier = Modifier.align(Alignment.CenterVertically).copyOnLongPress(reading, onClick),
                    )
                }
                WordBadges(result.rank, result.jlpt, result.frequency, Modifier.align(Alignment.CenterVertically))
            }
            // "食べなかった → 食べる": the typed form and the word it comes from, as the web shows it.
            result.formOf?.let { Badge("${query.trim()} → $it", accent = true) }
            // The first two senses, numbered as on the web, then how many more there are.
            result.senses.take(2).forEachIndexed { i, sense ->
                Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${i + 1}.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Column {
                        val label = senseLabel(sense)
                        if (label.isNotEmpty()) {
                            Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Text(
                            sense.glosses.ifEmpty { listOfNotNull(sense.info) }.joinToString("; "),
                            style = MaterialTheme.typography.bodyLarge,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
            if (result.senses.size > 2) {
                Text(
                    "+${result.senses.size - 2} autres sens",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(top = 4.dp, start = 24.dp),
                )
            }
        }
    }
}
