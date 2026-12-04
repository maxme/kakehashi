package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

private data class DataSource(val name: String, val use: String, val licence: String, val url: String)

// The same sources and licences as the web app's licences page (apps/web/src/lib/i18n.ts). Keep them in step.
private val sources = listOf(
    DataSource("JMdict and KANJIDIC2 (EDRDG)", "Mots, sens, lectures et sens des kanji", "CC BY-SA 4.0", "https://www.edrdg.org/"),
    DataSource("KanjiVG", "Ordre des traits et composants", "CC BY-SA 3.0", "https://kanjivg.tagaini.net/"),
    DataSource("Tatoeba", "Phrases d'exemple avec traductions anglaises et françaises", "CC BY 2.0 FR", "https://tatoeba.org/"),
    DataSource("OpenJLPT (listes JLPT de Jonathan Waller, CC BY)", "Niveau JLPT de chaque mot", "CC BY-SA 4.0", "https://github.com/evanclan/OpenJLPT"),
    DataSource("ja.wiktionary", "Expressions et proverbes japonais absents de JMdict", "CC BY-SA", "https://ja.wiktionary.org/"),
    DataSource("BCCWJ word list (NINJAL)", "Fréquence des mots dans les journaux", "Libre pour la recherche et l'éducation", "https://clrd.ninjal.ac.jp/bccwj/"),
    DataSource("JmdictFurigana", "Découpage des lectures par kanji (ex. 手招く)", "CC BY-SA 4.0", "https://github.com/Doublevil/JmdictFurigana"),
    DataSource("Jiten frequency lists", "Fréquence des mots dans les animes et les romans", "CC BY-SA 4.0", "https://jiten.moe/"),
    // Android only: the web app loads its fonts from Google Fonts at build time.
    DataSource(
        "Noto Serif JP, Noto Sans JP et Zen Maru Gothic (Google Fonts)",
        "Polices japonaises de l'application Android (sous-ensemble)",
        "SIL Open Font License 1.1",
        "https://fonts.google.com/",
    ),
)

/** Attributions of the data the dictionary is built from (required by their licences). */
@Composable
fun LicensesScreen() {
    LazyColumn(
        Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Licences et sources", style = MaterialTheme.typography.titleLarge)
                Text(
                    "Le dictionnaire est construit à partir de ces sources de données ouvertes. Chacune garde sa propre licence.",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Text(
                    "Les traductions automatiques (français, et certains sens de kanji) viennent d'un modèle de langue local.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        items(sources, key = { it.name }) { source ->
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(source.name, style = MaterialTheme.typography.titleSmall)
                    Text(source.use, style = MaterialTheme.typography.bodySmall)
                    Text("${source.licence} · ${source.url}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
    }
}
