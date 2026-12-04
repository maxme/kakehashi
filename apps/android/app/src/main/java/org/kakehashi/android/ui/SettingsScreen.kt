package org.kakehashi.android.ui

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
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
import org.kakehashi.android.data.ServerSettings

/** One chip per Japanese typeface of the web app's settings; the chosen one is selected. */
@Composable
private fun FontChips(selected: String, onChoose: (String) -> Unit) {
    Row(
        Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        japaneseFonts.forEach { font ->
            FilterChip(
                selected = selected == font.key,
                onClick = { onChoose(font.key) },
                label = { Text(font.label) },
            )
        }
    }
}

/** The server address, the gloss language, and the optional account. */
@Composable
fun SettingsScreen(
    settings: ServerSettings,
    api: KakehashiApi,
    onSaved: () -> Unit,
    onSignedOut: () -> Unit,
    onSignIn: () -> Unit,
    onThemeChange: (String) -> Unit,
    onOpenLicences: () -> Unit,
    onPaletteChange: (String) -> Unit,
    onWordFontChange: (String) -> Unit,
    onExampleFontChange: (String) -> Unit,
) {
    val scope = rememberCoroutineScope()
    var url by remember { mutableStateOf(settings.serverUrl) }
    var glossLang by remember { mutableStateOf(settings.glossLang) }
    var theme by remember { mutableStateOf(settings.themeMode) }
    var palette by remember { mutableStateOf(settings.palette) }
    var wordFont by remember { mutableStateOf(settings.wordFont) }
    var exampleFont by remember { mutableStateOf(settings.exampleFont) }
    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(16.dp)) {
        Text("Thème")
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("system" to "Système", "light" to "Clair", "dark" to "Sombre").forEach { (code, label) ->
                FilterChip(
                    selected = theme == code,
                    onClick = {
                        theme = code
                        settings.themeMode = code
                        onThemeChange(code)
                    },
                    label = { Text(label) },
                )
            }
        }

        Text("Couleurs", modifier = Modifier.padding(top = 24.dp))
        Row(
            Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            palettes.forEach { option ->
                FilterChip(
                    selected = palette == option.key,
                    onClick = {
                        palette = option.key
                        settings.palette = option.key
                        onPaletteChange(option.key)
                    },
                    label = { Text(option.label) },
                )
            }
        }

        Text("Police des mots", modifier = Modifier.padding(top = 24.dp))
        FontChips(wordFont) {
            wordFont = it
            settings.wordFont = it
            onWordFontChange(it)
        }

        Text("Police des phrases d'exemple", modifier = Modifier.padding(top = 24.dp))
        FontChips(exampleFont) {
            exampleFont = it
            settings.exampleFont = it
            onExampleFontChange(it)
        }

        Text("Langue des définitions", modifier = Modifier.padding(top = 24.dp))
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("en" to "English", "fr" to "Français").forEach { (code, label) ->
                FilterChip(
                    selected = glossLang == code,
                    onClick = {
                        glossLang = code
                        settings.glossLang = code
                    },
                    label = { Text(label) },
                )
            }
        }

        Text("Adresse du serveur", modifier = Modifier.padding(top = 24.dp))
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

        Button(onClick = onOpenLicences, modifier = Modifier.padding(top = 12.dp)) {
            Text("Licences et sources")
        }

        Text(
            "Le dictionnaire, les listes et l'historique restent sur ce téléphone. À la connexion, vos listes sont ajoutées à votre compte ; les changements faits ensuite ne sont pas synchronisés.",
            modifier = Modifier.padding(top = 24.dp),
        )
        if (settings.sessionCookie != null) {
            Text("Connecté : ${settings.accountEmail.orEmpty()}", modifier = Modifier.padding(top = 12.dp))
            WaniKaniSection(api)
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
        } else {
            Button(onClick = onSignIn, modifier = Modifier.padding(top = 12.dp)) {
                Text("Se connecter")
            }
        }
    }
}
