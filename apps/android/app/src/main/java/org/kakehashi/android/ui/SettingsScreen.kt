package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.ServerSettings

/** Where the app finds the Kakehashi server (the web app's address). */
@Composable
fun SettingsScreen(settings: ServerSettings, api: KakehashiApi, onSaved: () -> Unit, onSignedOut: () -> Unit) {
    val scope = rememberCoroutineScope()
    var url by remember { mutableStateOf(settings.serverUrl) }
    Column(Modifier.fillMaxWidth().padding(16.dp)) {
        Text("Adresse du serveur")
        OutlinedTextField(
            value = url,
            onValueChange = { url = it },
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
            singleLine = true,
            placeholder = { Text(ServerSettings.DEFAULT_URL) },
        )
        Button(
            onClick = {
                settings.serverUrl = url.ifBlank { ServerSettings.DEFAULT_URL }
                onSaved()
            },
            modifier = Modifier.padding(top = 12.dp),
        ) {
            Text("Enregistrer")
        }
        if (settings.sessionCookie != null) {
            Text("Connecté : ${settings.accountEmail.orEmpty()}", modifier = Modifier.padding(top = 24.dp))
            Button(
                onClick = {
                    scope.launch {
                        api.signOut()
                        settings.sessionCookie = null
                        settings.accountEmail = null
                        onSignedOut()
                    }
                },
                modifier = Modifier.padding(top = 8.dp),
            ) {
                Text("Se déconnecter")
            }
        }
    }
}
