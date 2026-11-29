package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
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
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import org.kakehashi.android.data.ApiException
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.ServerSettings

/** Sign in to an existing account, or create one, on the server the app is set to. */
@Composable
fun AccountScreen(api: KakehashiApi, settings: ServerSettings, onSignedIn: () -> Unit) {
    var creating by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    Column(Modifier.fillMaxWidth().padding(16.dp)) {
        Text(if (creating) "Créer un compte" else "Se connecter", style = androidx.compose.material3.MaterialTheme.typography.titleLarge)
        if (creating) {
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Nom") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
            )
        }
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("E-mail") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
        )
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Mot de passe (8 caractères min.)") },
            singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
        )
        error?.let { Text(it, modifier = Modifier.padding(top = 8.dp)) }
        Button(
            enabled = !busy && email.isNotBlank() && password.isNotBlank(),
            onClick = {
                busy = true
                error = null
                scope.launch {
                    try {
                        val cookie = if (creating) api.signUp(name.ifBlank { email }, email.trim(), password)
                        else api.signIn(email.trim(), password)
                        settings.sessionCookie = cookie
                        settings.accountEmail = email.trim()
                        onSignedIn()
                    } catch (e: ApiException) {
                        error = e.message
                    } catch (e: Exception) {
                        error = "Connexion impossible : ${e.message}"
                    } finally {
                        busy = false
                    }
                }
            },
            modifier = Modifier.padding(top = 16.dp),
        ) {
            Text(if (creating) "Créer le compte" else "Se connecter")
        }
        TextButton(onClick = { creating = !creating; error = null }) {
            Text(if (creating) "J'ai déjà un compte" else "Créer un compte")
        }
    }
}
