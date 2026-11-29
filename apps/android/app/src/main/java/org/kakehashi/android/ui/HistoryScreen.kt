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
import kotlinx.coroutines.launch
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.SearchHistoryItem

/** The reader's recent searches; tapping one searches it again. */
@Composable
fun HistoryScreen(api: KakehashiApi, signedIn: Boolean, onSignIn: () -> Unit, onOpenSearch: (String) -> Unit) {
    if (!signedIn) {
        SignInPrompt(onSignIn)
        return
    }
    var reload by remember { mutableStateOf(0) }
    val state by produceState<Result<List<SearchHistoryItem>>?>(null, reload) {
        value = runCatching { api.history() }
    }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        when (val result = state) {
            null -> Text("Chargement…")
            else -> result.fold(
                onSuccess = { history ->
                    if (history.isEmpty()) Text("Aucune recherche pour l'instant.")
                    else Button(onClick = { scope.launch { runCatching { api.clearHistory() }; reload++ } }) {
                        Text("Effacer l'historique")
                    }
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(history, key = { it.id }) { item ->
                            Card(Modifier.fillMaxWidth().clickable { onOpenSearch(item.query) }) {
                                Column(Modifier.padding(12.dp)) {
                                    Text(item.query)
                                }
                            }
                        }
                    }
                },
                onFailure = { Text("Impossible de charger l'historique : ${it.message}") },
            )
        }
    }
}
