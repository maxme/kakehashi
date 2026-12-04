package org.kakehashi.android.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.kakehashi.android.data.Headword
import org.kakehashi.android.data.Kana
import org.kakehashi.android.data.SearchFilter
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.SearchResult
import org.kakehashi.android.data.filterResults

/**
 * Search state. The search runs on Enter, entirely on the phone, and is recorded in the local
 * history; the suggestions are only listed while typing, and are not a search.
 */
class SearchViewModel(
    private val dictionary: OfflineDictionary,
    private val store: LocalStore,
    private val lang: () -> String,
) : ViewModel() {
    private val _results = MutableStateFlow<List<SearchResult>>(emptyList())
    val results: StateFlow<List<SearchResult>> = _results.asStateFlow()
    private val _suggestions = MutableStateFlow<List<Headword>>(emptyList())
    val suggestions: StateFlow<List<Headword>> = _suggestions.asStateFlow()
    private val _loading = MutableStateFlow(false)
    val loading: StateFlow<Boolean> = _loading.asStateFlow()
    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private var raw: List<SearchResult> = emptyList()
    private val _filters = MutableStateFlow<Set<SearchFilter>>(emptySet())
    val filters: StateFlow<Set<SearchFilter>> = _filters.asStateFlow()

    /** Chooses or drops a filter, as the web app's filter menu does; the results are those matching all of them. */
    fun toggleFilter(filter: SearchFilter) {
        _filters.value = if (filter in _filters.value) _filters.value - filter else _filters.value + filter
        _results.value = filterResults(raw, _filters.value)
    }

    suspend fun search(query: String) {
        val q = query.trim()
        _suggestions.value = emptyList()
        if (q.isEmpty()) {
            _results.value = emptyList()
            return
        }
        _loading.value = true
        _error.value = null
        try {
            val language = lang()
            val found = withContext(Dispatchers.IO) {
                store.recordSearch(q, language)
                dictionary.search(q, language)
            }
            raw = found
            _results.value = filterResults(found, _filters.value)
        } catch (e: Exception) {
            _error.value = e.message ?: "search failed"
        } finally {
            _loading.value = false
        }
    }

    /** Suggestions are a convenience: a failure to read them shows none instead of crashing. */
    suspend fun suggest(query: String) {
        val typed = Kana.suggestionQuery(query)
        _suggestions.value = if (typed == null) emptyList()
        else try {
            withContext(Dispatchers.IO) { dictionary.suggest(typed, lang()) }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            emptyList()
        }
    }
}

@Composable
fun SearchScreen(
    viewModel: SearchViewModel,
    initialQuery: String,
    onOpenWord: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    var query by remember { mutableStateOf(initialQuery) }
    val results by viewModel.results.collectAsState()
    val suggestions by viewModel.suggestions.collectAsState()
    val loading by viewModel.loading.collectAsState()
    val error by viewModel.error.collectAsState()
    val scope = rememberCoroutineScope()

    // A query given from the history runs at once, as if it had been typed and entered.
    LaunchedEffect(initialQuery) {
        if (initialQuery.isNotBlank()) viewModel.search(initialQuery)
    }
    // Suggestions appear a moment after the reader stops typing.
    LaunchedEffect(query) {
        delay(150)
        viewModel.suggest(query)
    }

    Column(modifier.fillMaxSize().padding(16.dp)) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            placeholder = { Text("neko, ねこ, 猫, cat…") },
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            // The search runs on Enter, as on the web: nothing is searched while typing.
            keyboardActions = KeyboardActions(onSearch = { scope.launch { viewModel.search(query) } }),
        )
        Kana.hiraganaHint(query)?.let { hint ->
            Text(hint, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp))
        }
        val filters by viewModel.filters.collectAsState()
        Row(
            Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            SearchFilter.entries.forEach { filter ->
                FilterChip(
                    selected = filter in filters,
                    onClick = { viewModel.toggleFilter(filter) },
                    label = { Text(filter.label) },
                )
            }
        }
        if (suggestions.isNotEmpty()) {
            Card(Modifier.fillMaxWidth().padding(top = 4.dp)) {
                Column {
                    suggestions.forEach { word ->
                        Row(
                            Modifier.fillMaxWidth().clickable { onOpenWord(word.entryId) }.padding(12.dp),
                            verticalAlignment = Alignment.Bottom,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(word.kanji ?: word.reading, fontWeight = FontWeight.Medium)
                            if (word.kanji != null) Text(word.reading, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }
        Text(
            text = when {
                loading -> "Recherche…"
                error != null -> error ?: ""
                results.isEmpty() && query.isNotBlank() && !loading -> ""
                results.isNotEmpty() -> "${results.size} résultats"
                else -> "Tapez un mot puis Entrée."
            },
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 12.dp, bottom = 8.dp),
        )
        if (loading) CircularProgressIndicator(Modifier.padding(8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(results, key = { it.id }) { result ->
                ResultCard(result, onClick = { onOpenWord(result.id) })
            }
        }
    }
}

@Composable
internal fun ResultCard(result: SearchResult, onClick: () -> Unit) {
    val headword = result.kanji.firstOrNull() ?: result.readings.firstOrNull() ?: ""
    val reading = if (result.kanji.isNotEmpty()) result.readings.firstOrNull() else null
    Card(Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(headword, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                if (reading != null) {
                    Text(reading, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
            val badges = badges(result.rank, result.jlpt, result.frequency)
            if (badges.isNotEmpty()) {
                Text(badges.joinToString(" · "), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
            }
            val first = result.senses.firstOrNull()
            if (first != null) {
                Text(senseLabel(first), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(first.glosses.take(3).joinToString("; "), style = MaterialTheme.typography.bodyLarge)
            }
        }
    }
}
