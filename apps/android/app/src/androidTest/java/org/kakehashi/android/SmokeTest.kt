package org.kakehashi.android

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Runs the app on an emulator (see .github/workflows/android.yml) and walks through the main
 * screens with the real offline dictionary: it catches crashes at launch, in search, on a word page
 * and on a kanji page before a build is published.
 */
@RunWith(AndroidJUnit4::class)
class SmokeTest {
    @get:Rule
    val rule = createAndroidComposeRule<MainActivity>()

    @Test
    fun launchShowsTheSearchScreenAndTheBottomBar() {
        rule.onNodeWithText("Recherche").assertIsDisplayed()
        rule.onNodeWithText("Historique").assertIsDisplayed()
        rule.onNodeWithText("Listes").assertIsDisplayed()
        rule.onNodeWithText("Réglages").assertIsDisplayed()
        rule.onNode(hasSetTextAction()).assertIsDisplayed()
    }

    @Test
    fun searchFindsTheWordAndOpensItsPage() {
        rule.onNode(hasSetTextAction()).performTextInput("ねこ")
        rule.onNode(hasSetTextAction()).performImeAction()
        rule.waitUntil(timeoutMillis = 15_000) {
            rule.onAllNodesWithText("猫").fetchSemanticsNodes().isNotEmpty()
        }
        rule.onAllNodesWithText("猫").onFirst().performClick()
        rule.waitUntil(timeoutMillis = 15_000) {
            rule.onAllNodesWithText("Sens").fetchSemanticsNodes().isNotEmpty()
        }
        rule.onNodeWithText("Sens").assertIsDisplayed()
    }

    @Test
    fun kanjiPageOpensFromTheWordPage() {
        rule.onNode(hasSetTextAction()).performTextInput("ねこ")
        rule.onNode(hasSetTextAction()).performImeAction()
        rule.waitUntil(timeoutMillis = 15_000) {
            rule.onAllNodesWithText("猫").fetchSemanticsNodes().isNotEmpty()
        }
        rule.onAllNodesWithText("猫").onFirst().performClick()
        rule.waitUntil(timeoutMillis = 15_000) {
            rule.onAllNodesWithText("Kanji").fetchSemanticsNodes().isNotEmpty()
        }
        // The kanji section is below the fold of the word page: scroll to its on-reading line before tapping it.
        rule.onAllNodes(hasClickAction() and hasAnyDescendant(hasText("on :", substring = true))).onFirst().performScrollTo().performClick()
        rule.waitUntil(timeoutMillis = 15_000) {
            rule.onAllNodesWithText("Mots").fetchSemanticsNodes().isNotEmpty()
        }
        rule.onNodeWithText("Mots").assertIsDisplayed()
    }
}
