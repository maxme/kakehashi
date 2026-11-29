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
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import org.kakehashi.android.data.Headword
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.ListSummary
import org.kakehashi.android.data.NotSignedInException

/** Shown instead of a list when the reader is not signed in. */
@Composable
fun SignInPrompt(onSignIn: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Connectez-vous pour sauvegarder des mots dans vos listes.")
        Button(onClick = onSignIn) { Text("Se connecter") }
    }
}

/** The reader's lists, and a field to create one. */
@Composable
fun ListsScreen(api: KakehashiApi, signedIn: Boolean, onSignIn: () -> Unit, onOpenList: (Int) -> Unit) {
    if (!signedIn) {
        SignInPrompt(onSignIn)
        return
    }
    var reload by remember { mutableStateOf(0) }
    val state by produceState<Result<List<ListSummary>>?>(null, reload) {
        value = runCatching { api.myLists() }
    }
    var newName by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    var error by remember { mutableStateOf<String?>(null) }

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
                    scope.launch {
                        runCatching { api.createList(newName.trim()) }
                            .onSuccess { newName = ""; reload++ }
                            .onFailure { error = it.message }
                    }
                },
            ) { Text("Créer") }
        }
        error?.let { Text(it) }
        when (val result = state) {
            null -> Text("Chargement…")
            else -> result.fold(
                onSuccess = { lists ->
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(lists, key = { it.id }) { list ->
                            Card(Modifier.fillMaxWidth().clickable { onOpenList(list.id) }) {
                                Column(Modifier.padding(12.dp)) {
                                    Text(list.name, style = MaterialTheme.typography.titleMedium)
                                    Text("${list.count} mot${if (list.count == 1) "" else "s"}", style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                },
                onFailure = { e ->
                    if (e is NotSignedInException) SignInPrompt(onSignIn)
                    else Text("Impossible de charger les listes : ${e.message}")
                },
            )
        }
    }
}

/** The words of one list; each opens its word page. */
@Composable
fun ListDetailScreen(api: KakehashiApi, listId: Int, onOpenWord: (Int) -> Unit) {
    val state by produceState<Result<List<Headword>>?>(null, listId) {
        value = runCatching { api.listEntries(listId) }
    }
    Column(Modifier.fillMaxSize().padding(16.dp)) {
        when (val result = state) {
            null -> Text("Chargement…")
            else -> result.fold(
                onSuccess = { words ->
                    if (words.isEmpty()) Text("Cette liste est vide.")
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(words, key = { it.entryId }) { word ->
                            Card(Modifier.fillMaxWidth().clickable { onOpenWord(word.entryId) }) {
                                Row(Modifier.padding(12.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(word.kanji ?: word.reading, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                    if (word.kanji != null) Text(word.reading, style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                        }
                    }
                },
                onFailure = { Text("Impossible de charger la liste : ${it.message}") },
            )
        }
    }
}

/** The lists of one word, as checkboxes: ticking one adds the word to it, unticking removes it. */
@Composable
fun SaveToListsSection(api: KakehashiApi, entryId: Int, signedIn: Boolean, onSignIn: () -> Unit) {
    if (!signedIn) {
        TextButton(onClick = onSignIn) { Text("Se connecter pour sauvegarder ce mot") }
        return
    }
    var reload by remember { mutableStateOf(0) }
    val data by produceState<Result<Pair<List<ListSummary>, List<Int>>>?>(null, entryId, reload) {
        value = runCatching { api.myLists() to api.listsContaining(entryId) }
    }
    val scope = rememberCoroutineScope()
    var message by remember { mutableStateOf<String?>(null) }
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("Listes", style = MaterialTheme.typography.titleMedium)
        when (val result = data) {
            null -> Text("Chargement…")
            else -> result.fold(
                onSuccess = { (lists, containing) ->
                    lists.forEach { list ->
                        val saved = list.id in containing
                        Row(
                            Modifier.fillMaxWidth().clickable {
                                scope.launch {
                                    runCatching {
                                        if (saved) api.removeFromList(list.id, entryId) else api.addToList(list.id, entryId)
                                    }.onSuccess { reload++ }
                                        .onFailure { message = it.message }
                                }
                            },
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(if (saved) "☑" else "☐", fontSize = 20.sp, modifier = Modifier.padding(end = 8.dp))
                            Text(list.name)
                        }
                    }
                },
                onFailure = { e ->
                    if (e is NotSignedInException) TextButton(onClick = onSignIn) { Text("Se connecter") }
                    else Text("Listes indisponibles : ${e.message}")
                },
            )
        }
        message?.let { Text(it) }
    }
}
