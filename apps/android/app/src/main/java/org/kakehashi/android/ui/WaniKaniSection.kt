package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import org.kakehashi.android.data.ApiException
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.NotSignedInException
import org.kakehashi.android.data.WaniKaniStatus

/**
 * Connects a WaniKani account (read only): the token is checked and stored on the server, which
 * syncs the progress. Needs the network; shown in the settings of a signed-in reader.
 */
@Composable
fun WaniKaniSection(api: KakehashiApi) {
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf<WaniKaniStatus?>(null) }
    var loadFailed by remember { mutableStateOf(false) }
    var token by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        try {
            status = api.wanikaniStatus()
        } catch (e: Exception) {
            loadFailed = true
        }
    }

    /** Runs one action, shows how it went, then reloads the connection. */
    fun run(done: String, action: suspend () -> Unit) {
        busy = true
        message = null
        scope.launch {
            message = try {
                action()
                done
            } catch (e: NotSignedInException) {
                "Connectez-vous pour relier WaniKani."
            } catch (e: ApiException) {
                when (e.message) {
                    "token rejected" -> "WaniKani a refusé ce jeton."
                    "TOO_MANY_REQUESTS" -> "Synchronisé il y a quelques minutes, réessayez plus tard."
                    else -> "Une erreur est survenue : ${e.message}"
                }
            } catch (e: Exception) {
                "Une erreur est survenue, réessayez."
            }
            try {
                status = api.wanikaniStatus()
                loadFailed = false
            } catch (e: Exception) {
                loadFailed = true
            }
            busy = false
        }
    }

    Column(Modifier.fillMaxWidth().padding(top = 24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("WaniKani", style = androidx.compose.material3.MaterialTheme.typography.titleMedium)
        Text(
            "Connectez votre compte WaniKani pour voir votre progression sur les mots et les kanji. L'accès est en lecture seule ; le jeton est stocké chiffré.",
            style = androidx.compose.material3.MaterialTheme.typography.bodyMedium,
        )
        val current = status
        when {
            current == null && loadFailed -> Text("WaniKani n'est pas joignable pour le moment.")
            current == null -> Text("Chargement…")
            current.connected -> {
                Text("Connecté en tant que ${current.username.orEmpty()} · ${current.items} éléments synchronisés")
                current.lastError?.let { Text("Dernière synchro échouée : $it") }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(enabled = !busy, onClick = { run("Synchronisé.") { api.wanikaniSync() } }) {
                        Text("Synchroniser")
                    }
                    TextButton(enabled = !busy, onClick = { run("Déconnecté.") { api.wanikaniDisconnect() } }) {
                        Text("Déconnecter")
                    }
                }
            }
            else -> {
                OutlinedTextField(
                    value = token,
                    onValueChange = { token = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    label = { Text("Jeton d'API (dans vos paramètres WaniKani)") },
                    visualTransformation = PasswordVisualTransformation(),
                )
                Button(
                    enabled = !busy && token.trim().length >= 10,
                    onClick = {
                        val chosen = token.trim()
                        token = ""
                        run("Compte relié et synchronisé.") { api.wanikaniConnect(chosen) }
                    },
                ) {
                    Text("Connecter")
                }
            }
        }
        message?.let { Text(it) }
    }
}
