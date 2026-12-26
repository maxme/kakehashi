package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Button
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.semantics.Role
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
    var confirming by remember { mutableStateOf<ListSummary?>(null) }
    confirming?.let { list ->
        ConfirmDialog(
            title = "Supprimer « ${list.name} » ?",
            text = "La liste et ${wordCount(list.count)} seront perdus" +
                (if (settings.sessionCookie != null) ", ici et sur votre compte." else "."),
            confirm = "Supprimer",
            onConfirm = { deleteList(list) },
            onDismiss = { confirming = null },
        )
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
                    PaperCard(onClick = { onOpenList(list.id) }) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(list.name, style = MaterialTheme.typography.titleMedium)
                                Text(wordCount(list.count), style = MaterialTheme.typography.bodySmall)
                            }
                            if (!list.isDefault) {
                                TextButton(onClick = { confirming = list }) {
                                    Text("Supprimer", color = MaterialTheme.colorScheme.error)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun wordCount(count: Int) = "$count mot${if (count == 1) "" else "s"}"

/** The words of one list; each opens its word page. */
@OptIn(ExperimentalLayoutApi::class)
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
    val name by produceState("", listId) {
        value = withContext(Dispatchers.IO) { store.lists().firstOrNull { it.id == listId }?.name.orEmpty() }
    }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        val current = words
        if (current == null) {
            Text("Chargement…")
        } else {
            if (current.isEmpty()) Text("Cette liste est vide.")
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(current, key = { it.entryId }) { word ->
                    PaperCard(onClick = { onOpenWord(word.entryId) }) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(word.kanji ?: word.reading, fontSize = 20.sp, fontWeight = FontWeight.Bold, fontFamily = LocalWordFont.current, modifier = Modifier.align(Alignment.CenterVertically))
                                    if (word.kanji != null) {
                                        Text(word.reading, style = MaterialTheme.typography.bodyMedium, fontFamily = LocalWordFont.current, modifier = Modifier.align(Alignment.CenterVertically))
                                    }
                                    WordBadges(word.rank, word.jlpt, word.frequency, Modifier.align(Alignment.CenterVertically))
                                }
                                word.gloss?.let {
                                    Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                            TextButton(
                                onClick = {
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
                                },
                            ) { Text("Retirer") }
                        }
                    }
                }
            }
        }
    }
}

/**
 * "Enregistrer", or how many lists hold the word: opens a sheet with the lists as checkboxes. Ticking one
 * adds the word to it, unticking removes it.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SaveToListsButton(store: LocalStore, api: KakehashiApi, settings: ServerSettings, entryId: Int, compact: Boolean = false) {
    var reload by remember { mutableStateOf(0) }
    var open by remember { mutableStateOf(false) }
    val data by produceState<Pair<List<ListSummary>, Set<Int>>?>(null, entryId, reload) {
        value = withContext(Dispatchers.IO) { store.lists() to store.listsContaining(entryId) }
    }
    val scope = rememberCoroutineScope()
    val (lists, containing) = data ?: return
    if (compact) {
        // An icon only, for the rows of the argot list: the label is the sheet's title.
        IconButton(onClick = { open = true }) {
            Icon(
                if (containing.isEmpty()) AppIcons.BookmarkBorder else AppIcons.Bookmark,
                contentDescription = "Ajouter à une liste",
                tint = if (containing.isEmpty()) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.primary,
            )
        }
    } else {
        OutlinedButton(onClick = { open = true }) {
            Icon(
                if (containing.isEmpty()) AppIcons.BookmarkBorder else AppIcons.Bookmark,
                contentDescription = null,
                modifier = Modifier.padding(end = 8.dp).size(18.dp),
            )
            Text(
                when (containing.size) {
                    0 -> "Enregistrer"
                    1 -> "Dans 1 liste"
                    else -> "Dans ${containing.size} listes"
                },
            )
        }
    }
    if (!open) return
    ModalBottomSheet(onDismissRequest = { open = false }) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) {
            Text("Ajouter à une liste", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(bottom = 8.dp))
            lists.forEach { list ->
                val saved = list.id in containing
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 48.dp).toggleable(saved, role = Role.Checkbox) {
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
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Checkbox(checked = saved, onCheckedChange = null)
                    Text(list.name, Modifier.weight(1f))
                    Text(wordCount(list.count), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}
