package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import java.text.DateFormat
import java.util.Date
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.LocalStore

/** The reader's recent searches, kept on the phone; tapping one searches it again. */
@Composable
fun HistoryScreen(store: LocalStore, onOpenSearch: (String) -> Unit) {
    var reload by remember { mutableStateOf(0) }
    val queries by produceState<List<LocalStore.HistoryEntry>?>(null, reload) {
        value = withContext(Dispatchers.IO) { store.history() }
    }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val current = queries
        when {
            current == null -> Text("Chargement…")
            current.isEmpty() -> Text("Aucune recherche pour l'instant.")
            else -> {
                var confirming by remember { mutableStateOf(false) }
                TextButton(onClick = { confirming = true }, modifier = Modifier.align(Alignment.End)) {
                    Text("Effacer l'historique")
                }
                if (confirming) {
                    ConfirmDialog(
                        title = "Effacer l'historique ?",
                        text = "Toutes vos recherches seront effacées de ce téléphone.",
                        confirm = "Effacer",
                        onConfirm = {
                            scope.launch {
                                withContext(Dispatchers.IO) { store.clearHistory() }
                                reload++
                            }
                        },
                        onDismiss = { confirming = false },
                    )
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(current, key = { it.query }) { entry ->
                        PaperCard(onClick = { onOpenSearch(entry.query) }) {
                            Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(entry.query, fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f))
                                Text(entry.lang.uppercase(), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT).format(Date(entry.createdAt)),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(start = 8.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
