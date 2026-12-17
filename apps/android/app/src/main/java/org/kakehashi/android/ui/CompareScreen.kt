package org.kakehashi.android.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.CompareCell
import org.kakehashi.android.data.CompareSide
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings
import org.kakehashi.android.data.compareRows

/** The two entries of `A #compare B` side by side; a shared value is in bold. */
@Composable
fun CompareScreen(
    dictionary: OfflineDictionary,
    a: String,
    b: String,
    settings: ServerSettings,
) {
    val state by produceState<Result<Pair<CompareSide, CompareSide>>?>(null, a, b) {
        value = runCatching {
            withContext(Dispatchers.IO) {
                resolveSide(dictionary, a, settings.glossLang) to resolveSide(dictionary, b, settings.glossLang)
            }
        }
    }
    when (val result = state) {
        null -> CircularProgressIndicator(Modifier.padding(16.dp))
        else -> result.fold(
        onSuccess = { (left, right) ->
            Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(16.dp)) {
                Row {
                    Text(left.header, fontSize = 24.sp, fontWeight = FontWeight.Bold, fontFamily = LocalWordFont.current)
                    Text("  /  ", fontSize = 24.sp)
                    Text(right.header, fontSize = 24.sp, fontWeight = FontWeight.Bold, fontFamily = LocalWordFont.current)
                }
                listOf(left, right).filter { it.isMissing() }.forEach { side ->
                    Text("${side.header} n'est pas dans le dictionnaire.", modifier = Modifier.padding(top = 8.dp))
                }
                Row(Modifier.padding(top = 16.dp)) {
                    Text("", modifier = Modifier.width(96.dp))
                    Text(left.header, Modifier.weight(1f), fontFamily = LocalWordFont.current, fontWeight = FontWeight.Bold)
                    Text(right.header, Modifier.weight(1f), fontFamily = LocalWordFont.current, fontWeight = FontWeight.Bold)
                }
                HorizontalDivider(Modifier.padding(vertical = 4.dp))
                compareRows(left, right, settings.glossLang).forEach { row ->
                    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
                        Text(row.label, Modifier.width(96.dp), color = MaterialTheme.colorScheme.onSurfaceVariant)
                        CellColumn(row.left, Modifier.weight(1f))
                        CellColumn(row.right, Modifier.weight(1f))
                    }
                }
                Text(
                    "En gras : ce que les deux ont en commun.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(top = 16.dp),
                )
            }
        },
        onFailure = { Text("Impossible de comparer : ${it.message}", modifier = Modifier.padding(16.dp)) },
        )
    }
}

@Composable
private fun CellColumn(cells: List<CompareCell>, modifier: Modifier) {
    Column(modifier) {
        if (cells.isEmpty()) {
            Text("—", color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        cells.forEach { cell ->
            Text(
                cell.text,
                fontWeight = if (cell.shared) FontWeight.Bold else FontWeight.Normal,
                color = if (cell.shared) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface,
                fontFamily = LocalWordFont.current,
            )
        }
    }
}

private fun CompareSide.isMissing(): Boolean = when (this) {
    is CompareSide.Kanji -> detail == null
    is CompareSide.Word -> entry == null
}

private fun resolveSide(dictionary: OfflineDictionary, text: String, lang: String): CompareSide {
    val single = text.codePointCount(0, text.length) == 1 &&
        Character.UnicodeScript.of(text.codePointAt(0)) == Character.UnicodeScript.HAN
    return if (single) {
        CompareSide.Kanji(text, dictionary.kanji(text, lang))
    } else {
        val first = dictionary.search(text, lang).firstOrNull()
        CompareSide.Word(text, first?.let { dictionary.entry(it.id, lang) })
    }
}
