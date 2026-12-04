package org.kakehashi.android.ui

import android.speech.tts.TextToSpeech
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import java.util.Locale

/**
 * Reads Japanese aloud with the phone's text-to-speech (the web reads with the browser's voices).
 * Returns the function to call with the text; the engine is shut down when the screen leaves.
 */
@Composable
fun rememberSpeak(): (String) -> Unit {
    val context = LocalContext.current
    val engine = remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        val tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) engine.value?.setLanguage(Locale.JAPANESE)
        }
        engine.value = tts
        onDispose {
            tts.shutdown()
            engine.value = null
        }
    }
    return { text -> engine.value?.speak(text, TextToSpeech.QUEUE_FLUSH, null, null) }
}
