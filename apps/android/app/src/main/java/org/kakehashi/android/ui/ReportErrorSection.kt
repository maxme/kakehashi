package org.kakehashi.android.ui

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.NotSignedInException

private val REPORT_KINDS = listOf(
    "translation" to "Un sens ou une traduction",
    "reading" to "Une lecture",
    "example" to "Une phrase d'exemple",
    "other" to "Autre chose",
)

/** Lets a signed-in reader tell the administrators what is wrong with a word. Needs the network. */
@Composable
fun ReportErrorSection(api: KakehashiApi, entryId: Int) {
    val scope = rememberCoroutineScope()
    var open by remember { mutableStateOf(false) }
    var kind by remember { mutableStateOf(REPORT_KINDS.first().first) }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf<String?>(null) }

    TextButton(onClick = { open = !open; status = null }) { Text("Signaler une erreur") }
    if (open) {
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Ce qui ne va pas")
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                REPORT_KINDS.forEach { (code, label) ->
                    FilterChip(selected = kind == code, onClick = { kind = code }, label = { Text(label) })
                }
            }
            OutlinedTextField(
                value = message,
                onValueChange = { message = it },
                modifier = Modifier.fillMaxWidth(),
                minLines = 3,
                label = { Text("Détails") },
                placeholder = { Text("Que faudrait-il lire à la place ?") },
            )
            Button(
                enabled = !busy && message.trim().length >= 3,
                onClick = {
                    busy = true
                    status = null
                    val text = message.trim()
                    scope.launch {
                        status = try {
                            api.createReport(entryId, kind, text)
                            message = ""
                            "Merci. Le signalement a été envoyé aux administrateurs."
                        } catch (e: NotSignedInException) {
                            "Connectez-vous pour signaler une erreur."
                        } catch (e: Exception) {
                            "Le signalement n'a pas pu être envoyé. Réessayez."
                        }
                        busy = false
                    }
                },
            ) {
                Text(if (busy) "Envoi…" else "Envoyer le signalement")
            }
            status?.let { Text(it) }
        }
    }
}
