package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.kakehashi.android.data.EntryDetails
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.OfflineDictionary
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** The word page: headword and readings, its senses by part of speech, example sentences and kanji. */
@Composable
fun WordScreen(dictionary: OfflineDictionary, api: KakehashiApi, id: Int, signedIn: Boolean, onSignIn: () -> Unit) {
    val state by produceState<Result<EntryDetails>?>(initialValue = null, id) {
        value = runCatching {
            withContext(Dispatchers.IO) { dictionary.entry(id, "en") }
                ?: throw IllegalStateException("ce mot n'est pas dans le dictionnaire")
        }
    }
    val result = state
    when {
        result == null -> CircularProgressIndicator(Modifier.padding(16.dp))
        result.isFailure -> Text(
            "Impossible de charger ce mot : ${result.exceptionOrNull()?.message}",
            modifier = Modifier.padding(16.dp),
        )
        else -> WordContent(result.getOrThrow(), api, signedIn, onSignIn)
    }
}

@Composable
private fun WordContent(entry: EntryDetails, api: KakehashiApi, signedIn: Boolean, onSignIn: () -> Unit) {
    val headword = entry.kanji.firstOrNull()?.text ?: entry.readings.firstOrNull()?.text ?: ""
    val reading = if (entry.kanji.isNotEmpty()) entry.readings.firstOrNull()?.text else null
    val senses = entry.senses["en"].orEmpty()
    val badges = badges(entry.rank, entry.jlpt, entry.frequencies.minOfOrNull { it.rank })

    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(headword, fontSize = 40.sp, fontWeight = FontWeight.Bold)
            if (reading != null) {
                Text(reading, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        if (entry.kanji.size > 1 || entry.readings.size > 1) {
            Text(
                "Autres formes : " + (entry.kanji.drop(1).map { it.text } + entry.readings.drop(1).map { it.text }).joinToString(" · "),
                style = MaterialTheme.typography.bodyMedium,
            )
        }
        if (badges.isNotEmpty()) {
            Text(badges.joinToString(" · "), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
        }

        Text("Sens", style = MaterialTheme.typography.titleMedium)
        senses.forEachIndexed { index, sense ->
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    "${index + 1}. ${sense.partsOfSpeech.map(::partOfSpeechLabel).distinct().joinToString(" · ")}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(sense.glosses.joinToString("; "), style = MaterialTheme.typography.bodyLarge)
            }
        }
        if (senses.isEmpty()) {
            Text("Pas de sens en anglais pour ce mot.", style = MaterialTheme.typography.bodyMedium)
        }

        if (entry.sentences.isNotEmpty()) {
            Text("Exemples", style = MaterialTheme.typography.titleMedium)
            entry.sentences.forEach { sentence ->
                Column(Modifier.fillMaxWidth()) {
                    Text(sentence.ja, style = MaterialTheme.typography.bodyLarge)
                    val translation = sentence.en ?: sentence.fr
                    if (translation != null) {
                        Text(translation, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        SaveToListsSection(api, entry.id, signedIn, onSignIn)

        if (entry.kanjiInfo.isNotEmpty()) {
            Text("Kanji", style = MaterialTheme.typography.titleMedium)
            entry.kanjiInfo.forEach { kanji ->
                Text(
                    "${kanji.literal} : ${kanji.meanings.joinToString(", ")}" +
                        kanji.onReadings.takeIf { it.isNotEmpty() }?.let { "  on: ${it.joinToString("、")}" }.orEmpty() +
                        kanji.kunReadings.takeIf { it.isNotEmpty() }?.let { "  kun: ${it.joinToString("、")}" }.orEmpty(),
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
    }
}
