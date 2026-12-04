package org.kakehashi.android.ui

import android.media.MediaPlayer
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember

/**
 * Plays a remote audio file (a Wikimedia Commons pronunciation) with the phone's media player.
 * Returns the function that starts it; the player is released when the screen leaves.
 */
@Composable
fun rememberRemoteAudio(url: String?): () -> Unit {
    val player = remember(url) { MediaPlayer() }
    DisposableEffect(player) {
        onDispose { player.release() }
    }
    return remember(player, url) {
        {
            if (url != null) {
                runCatching {
                    player.reset()
                    player.setDataSource(url)
                    player.setOnPreparedListener { it.start() }
                    player.prepareAsync()
                }
            }
        }
    }
}
