package org.kakehashi.android.ui

import android.widget.Toast
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.combinedClickable
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString

/**
 * A long press copies [text] to the clipboard (with a short confirmation). A tap still does [onClick],
 * so a word inside a clickable card keeps opening the card.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun Modifier.copyOnLongPress(text: String, onClick: () -> Unit = {}): Modifier {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    return combinedClickable(
        onClick = onClick,
        onLongClick = {
            clipboard.setText(AnnotatedString(text))
            Toast.makeText(context, "Copié : $text", Toast.LENGTH_SHORT).show()
        },
    )
}
