package org.kakehashi.android.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.Headword
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.ListSummary
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings
import org.kakehashi.android.data.pullLists
import org.kakehashi.android.data.mirrorChange
import org.kakehashi.android.data.mirrorDelete

/** The reader's lists on the phone, and a field to create one. */
@Composable
fun ListsScreen(store: LocalStore, api: KakehashiApi, settings: ServerSettings, onOpenList: (Int) -> Unit) {
    var reload by remember { mutableStateOf(0) }
    val lists by produceState<List<ListSummary>?>(null, reload) {
        value = withContext(Dispatchers.IO) { store.lists() }
    }
    var newName by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    val deleteList: (ListSummary) -> Unit = { list ->
        scope.launch {
            withContext(Dispatchers.IO) { store.deleteList(list.id) }
            api.mirrorDelete(settings, list.name)
            reload++
        }
    }
    // When signed in, the account's lists are brought here each time this page opens.
    LaunchedEffect(Unit) {
        if (settings.sessionCookie != null) {
            runCatching { withContext(Dispatchers.IO) { api.pullLists(store) } }
            reload++
        }
    }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = newName,
                onValueChange = { newName = it },
                placeholder = { Text("Nouvelle liste") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(0.7f),
            )
            Button(
                enabled = newName.isNotBlank(),
                onClick = {
                    val name = newName.trim()
                    scope.launch {
                        withContext(Dispatchers.IO) { store.createList(name) }
                        api.mirrorChange(settings, name) {}
                        newName = ""
                        reload++
                    }
                },
            ) { Text("Créer") }
        }
        val current = lists
        if (current == null) {
            Text("Chargement…")
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(current, key = { it.id }) { list ->
                    Card(Modifier.fillMaxWidth().clickable { onOpenList(list.id) }) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(list.name, style = MaterialTheme.typography.titleMedium)
                                Text("${list.count} mot${if (list.count == 1) "" else "s"}", style = MaterialTheme.typography.bodySmall)
                            }
                            if (!list.isDefault) {
                                Text(
                                    "Supprimer",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.error,
                                    modifier = Modifier.clickable { deleteList(list) }.padding(8.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

/** The words of one list; each opens its word page. */
@Composable
fun ListDetailScreen(
    store: LocalStore,
    dictionary: OfflineDictionary,
    api: KakehashiApi,
    settings: ServerSettings,
    listId: Int,
    onOpenWord: (Int) -> Unit,
) {
    var reload by remember { mutableStateOf(0) }
    val words by produceState<List<Headword>?>(null, listId, reload) {
        value = withContext(Dispatchers.IO) { dictionary.headwords(store.entryIds(listId), settings.glossLang) }
    }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().padding(16.dp)) {
        val current = words
        if (current == null) {
            Text("Chargement…")
        } else {
            if (current.isEmpty()) Text("Cette liste est vide.")
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(current, key = { it.entryId }) { word ->
                    Card(Modifier.fillMaxWidth().clickable { onOpenWord(word.entryId) }) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(word.kanji ?: word.reading, fontSize = 20.sp, fontWeight = FontWeight.Bold, fontFamily = LocalWordFont.current)
                                    if (word.kanji != null) {
                                        Text(word.reading, style = MaterialTheme.typography.bodyMedium, fontFamily = LocalWordFont.current)
                                    }
                                }
                                val badges = badges(word.rank, word.jlpt, word.frequency)
                                if (badges.isNotEmpty()) {
                                    Text(badges.joinToString(" · "), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                }
                                word.gloss?.let {
                                    Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                            Text(
                                "Retirer",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.clickable {
                                    scope.launch {
                                        val name = withContext(Dispatchers.IO) {
                                            store.remove(listId, word.entryId)
                                            store.lists().firstOrNull { it.id == listId }?.name
                                        }
                                        if (name != null) {
                                            api.mirrorChange(settings, name, create = false) { removeFromList(it, word.entryId) }
                                        }
                                        reload++
                                    }
                                }.padding(8.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

/** The lists of one word, as checkboxes: ticking one adds the word to it, unticking removes it. */
@Composable
fun SaveToListsSection(store: LocalStore, api: KakehashiApi, settings: ServerSettings, entryId: Int) {
    var reload by remember { mutableStateOf(0) }
    val data by produceState<Pair<List<ListSummary>, Set<Int>>?>(null, entryId, reload) {
        value = withContext(Dispatchers.IO) { store.lists() to store.listsContaining(entryId) }
    }
    val scope = rememberCoroutineScope()
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("Listes", style = MaterialTheme.typography.titleMedium)
        val current = data
        if (current == null) {
            Text("Chargement…")
        } else {
            val (lists, containing) = current
            lists.forEach { list ->
                val saved = list.id in containing
                Row(
                    Modifier.fillMaxWidth().clickable {
                        scope.launch {
                            withContext(Dispatchers.IO) {
                                if (saved) store.remove(list.id, entryId) else store.add(list.id, entryId)
                            }
                            api.mirrorChange(settings, list.name) { remoteId ->
                                if (saved) removeFromList(remoteId, entryId) else addToList(remoteId, entryId)
                            }
                            reload++
                        }
                    },
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(if (saved) "☑" else "☐", fontSize = 20.sp, modifier = Modifier.padding(end = 8.dp))
                    Text(list.name)
                }
            }
        }
    }
}
