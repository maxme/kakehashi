package org.kakehashi.android.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.BaselineShift
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.ConjugatedForm
import org.kakehashi.android.data.Conjugation
import org.kakehashi.android.data.CommonsAudio
import org.kakehashi.android.data.EntryDetails
import org.kakehashi.android.data.FuriganaSegment
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.Expression
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings

private val commons = CommonsAudio()

/**
 * The word page: headword and readings, its senses by part of speech (in English or French, with a
 * tab for each; the choice is remembered), example sentences and kanji. Everything is read from the phone.
 */
@Composable
fun WordScreen(
    dictionary: OfflineDictionary,
    store: LocalStore,
    api: KakehashiApi,
    id: Int,
    settings: ServerSettings,
    onOpenKanji: (String) -> Unit,
    onOpenWord: (Int) -> Unit,
) {
    var lang by remember { mutableStateOf(settings.glossLang) }
    val state by produceState<Result<EntryDetails>?>(initialValue = null, id, lang) {
        val language = lang
        value = runCatching {
            withContext(Dispatchers.IO) { dictionary.entry(id, language) }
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
        else -> WordContent(
            entry = result.getOrThrow(),
            lang = lang,
            onLang = { chosen ->
                settings.glossLang = chosen
                lang = chosen
            },
            store = store,
            api = api,
            settings = settings,
            onOpenKanji = onOpenKanji,
            onOpenWord = onOpenWord,
        )
    }
}

/** A sentence with the reading of its kanji in small type raised above the line (a plain ruby stand-in). */
private fun furiganaText(segments: List<FuriganaSegment>): AnnotatedString = buildAnnotatedString {
    segments.forEach { segment ->
        append(segment.text)
        segment.reading?.let { reading ->
            withStyle(SpanStyle(fontSize = 10.sp, baselineShift = BaselineShift.Superscript)) { append(reading) }
        }
    }
}

private val conjugationLabels = mapOf(
    "Dictionary form" to "Forme du dictionnaire",
    "Polite" to "Polie",
    "Negative" to "Négative",
    "Past" to "Passé",
    "Past negative" to "Passé négatif",
    "Te-form" to "Forme te",
    "Potential" to "Potentiel",
    "Passive" to "Passive",
    "Causative" to "Causative",
    "Volitional" to "Volitive",
    "Imperative" to "Impérative",
    "Conditional" to "Conditionnelle",
)

/** The common inflections of a verb, two per row; each as written (with its kanji) above its kana. */
@Composable
private fun ConjugationSection(forms: List<ConjugatedForm>) {
    Text("Conjugaison", style = MaterialTheme.typography.titleMedium)
    forms.chunked(2).forEach { pair ->
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            pair.forEach { f ->
                Column(Modifier.weight(1f)) {
                    Text(
                        conjugationLabels[f.label] ?: f.label,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(f.written ?: f.form, style = MaterialTheme.typography.bodyLarge)
                    if (f.written != null) {
                        Text(f.form, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            if (pair.size == 1) Spacer(Modifier.weight(1f))
        }
    }
}

@Composable
private fun WordContent(
    entry: EntryDetails,
    lang: String,
    onLang: (String) -> Unit,
    store: LocalStore,
    api: KakehashiApi,
    settings: ServerSettings,
    onOpenKanji: (String) -> Unit,
    onOpenWord: (Int) -> Unit,
) {
    val speak = rememberSpeak()
    val headword = entry.kanji.firstOrNull()?.text ?: entry.readings.firstOrNull()?.text ?: ""
    val reading = if (entry.kanji.isNotEmpty()) entry.readings.firstOrNull()?.text else null
    // As on the web: without a French sense, the English ones are shown and the reader is told so.
    val ownSenses = entry.senses[lang].orEmpty()
    val fellBack = lang == "fr" && ownSenses.isEmpty() && entry.senses["en"].orEmpty().isNotEmpty()
    val senses = if (fellBack) entry.senses["en"].orEmpty() else ownSenses
    val badges = badges(entry.rank, entry.jlpt, entry.frequencies.minOfOrNull { it.rank })
    val commonsUrl by produceState<String?>(null, headword, reading) {
        value = commons.audioUrl(listOf(headword, reading.orEmpty()))
    }
    val playCommons = rememberRemoteAudio(commonsUrl)

    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                headword,
                fontSize = 40.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = LocalWordFont.current,
                modifier = Modifier.copyOnLongPress(headword),
            )
            if (reading != null) {
                Text(
                    reading,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontFamily = LocalWordFont.current,
                    modifier = Modifier.copyOnLongPress(reading),
                )
            }
            Text("🔊", fontSize = 22.sp, modifier = Modifier.clickable { speak(headword) })
            if (commonsUrl != null) {
                Text(
                    "🎧 Commons",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.clickable { playCommons() },
                )
            }
        }
        entry.kanji.drop(1).takeIf { it.isNotEmpty() }?.let { others ->
            Text("Écrit aussi : " + others.joinToString(" · ") { it.text }, style = MaterialTheme.typography.bodyMedium)
        }
        entry.readings.drop(1).takeIf { it.isNotEmpty() }?.let { others ->
            Text("Se lit aussi : " + others.joinToString(" · ") { it.text }, style = MaterialTheme.typography.bodyMedium)
        }
        if (badges.isNotEmpty()) {
            Text(badges.joinToString(" · "), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
        }
        if (entry.frequencies.isNotEmpty()) {
            // As on the web: five bars for the best rank in the frequency lists.
            val level = frequencyLevel(entry.frequencies.minOf { it.rank })
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    (1..5).forEach { n ->
                        Box(
                            Modifier.width(4.dp).height((4 + n * 2).dp).background(
                                if (n <= level) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant,
                                RoundedCornerShape(2.dp),
                            ),
                        )
                    }
                }
                Text(FREQUENCY_LEVEL_LABELS[level - 1], style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("en" to "English", "fr" to "Français").forEach { (code, label) ->
                FilterChip(selected = lang == code, onClick = { onLang(code) }, label = { Text(label) })
            }
        }

        Text("Sens", style = MaterialTheme.typography.titleMedium)
        if (fellBack) {
            Text(
                "Pas encore de traduction française — affichage en anglais",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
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
            Text(
                if (lang == "fr") "Pas de sens en français pour ce mot." else "Pas de sens en anglais pour ce mot.",
                style = MaterialTheme.typography.bodyMedium,
            )
        }

        if (entry.sentences.isNotEmpty()) {
            Text("Exemples", style = MaterialTheme.typography.titleMedium)
            entry.sentences.forEach { sentence ->
                Column(Modifier.fillMaxWidth()) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            sentence.furigana?.let(::furiganaText) ?: AnnotatedString(sentence.ja),
                            style = MaterialTheme.typography.bodyLarge,
                            fontFamily = LocalExampleFont.current,
                        )
                        Text("🔊", modifier = Modifier.clickable { speak(sentence.ja) })
                    }
                    val translation = if (lang == "fr") sentence.fr ?: sentence.en else sentence.en ?: sentence.fr
                    if (translation != null) {
                        Text(translation, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        if (entry.expressions.isNotEmpty()) {
            Text("Expressions", style = MaterialTheme.typography.titleMedium)
            entry.expressions.forEach { expression ->
                Column(Modifier.fillMaxWidth().clickable { onOpenWord(expression.id) }) {
                    Text(expression.kanji ?: expression.reading, style = MaterialTheme.typography.bodyLarge, fontFamily = LocalWordFont.current)
                    if (expression.kanji != null) {
                        Text(
                            expression.reading,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontFamily = LocalWordFont.current,
                        )
                    }
                    expression.gloss?.let { Text(it, style = MaterialTheme.typography.bodyMedium) }
                }
            }
        }

        // As on the web: the main reading, and the senses in this language (English when there are none).
        val main = entry.kanji.firstOrNull()?.text
        val mainReading = entry.readings.firstOrNull { it.restrictTo.isEmpty() || (main != null && main in it.restrictTo) }
        val conjugation = Conjugation.table(
            mainReading?.text.orEmpty(),
            entry.senses[lang].orEmpty().ifEmpty { entry.senses["en"].orEmpty() }.flatMap { it.partsOfSpeech },
            main,
        )
        if (conjugation != null) ConjugationSection(conjugation)

        SaveToListsSection(store, api, settings, entry.id)

        if (entry.kanjiInfo.isNotEmpty()) {
            Text("Kanji", style = MaterialTheme.typography.titleMedium)
            entry.kanjiInfo.forEach { kanji ->
                Row(
                    Modifier.fillMaxWidth().testTag("kanji-${kanji.literal}").clickable { onOpenKanji(kanji.literal) },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    StrokeOrder(kanji.strokes, kanji.literal, Modifier.size(72.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(kanji.literal, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                        Text(kanji.meanings.joinToString(", "), style = MaterialTheme.typography.bodyMedium)
                        val readings = listOfNotNull(
                            kanji.onReadings.takeIf { it.isNotEmpty() }?.let { "on : ${it.joinToString("、")}" },
                            kanji.kunReadings.takeIf { it.isNotEmpty() }?.let { "kun : ${it.joinToString("、")}" },
                        )
                        if (readings.isNotEmpty()) {
                            Text(readings.joinToString("  "), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }

        if (settings.sessionCookie != null) ReportErrorSection(api, entry.id)
    }
}

