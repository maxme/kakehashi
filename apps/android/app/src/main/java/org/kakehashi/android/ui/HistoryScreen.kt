package org.kakehashi.android.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.LocalStore

/** The reader's recent searches, kept on the phone; tapping one searches it again. */
@Composable
fun HistoryScreen(store: LocalStore, onOpenSearch: (String) -> Unit) {
    var reload by remember { mutableStateOf(0) }
    val queries by produceState<List<String>?>(null, reload) {
        value = withContext(Dispatchers.IO) { store.history() }
    }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val current = queries
        when {
            current == null -> Text("Chargement…")
            current.isEmpty() -> Text("Aucune recherche pour l'instant.")
            else -> {
                Button(onClick = {
                    scope.launch {
                        withContext(Dispatchers.IO) { store.clearHistory() }
                        reload++
                    }
                }) {
                    Text("Effacer l'historique")
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(current, key = { it }) { query ->
                        Card(Modifier.fillMaxWidth().clickable { onOpenSearch(query) }) {
                            Column(Modifier.padding(12.dp)) {
                                Text(query)
                            }
                        }
                    }
                }
            }
        }
    }
}
