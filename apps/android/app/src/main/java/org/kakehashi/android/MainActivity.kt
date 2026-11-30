package org.kakehashi.android

import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.OfflineDatabase
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings
import org.kakehashi.android.ui.AccountScreen
import org.kakehashi.android.ui.HistoryScreen
import org.kakehashi.android.ui.KakehashiTheme
import org.kakehashi.android.ui.ListDetailScreen
import org.kakehashi.android.ui.ListsScreen
import org.kakehashi.android.ui.SearchScreen
import org.kakehashi.android.ui.SearchViewModel
import org.kakehashi.android.ui.SettingsScreen
import org.kakehashi.android.ui.WordScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val settings = ServerSettings(applicationContext)
        val api = KakehashiApi(
            serverUrl = { settings.serverUrl },
            sessionCookie = { settings.sessionCookie },
        )
        val dictionary = OfflineDictionary(OfflineDatabase(applicationContext))
        setContent {
            KakehashiTheme {
                KakehashiApp(api = api, dictionary = dictionary, settings = settings)
            }
        }
    }
}

private const val SEARCH = "search?q={q}"
private const val WORD = "word/{id}"
private const val HISTORY = "history"
private const val LISTS = "lists"
private const val LIST = "list/{id}"
private const val LOGIN = "login"
private const val SETTINGS = "settings"

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KakehashiApp(api: KakehashiApi, dictionary: OfflineDictionary, settings: ServerSettings) {
    val navController = rememberNavController()
    // Read by the screens each time they are shown; updated on sign-in and sign-out.
    var signedIn by remember { mutableStateOf(settings.sessionCookie != null) }
    val signIn = { navController.navigate(LOGIN) }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        topBar = {
            TopAppBar(
                title = { Text("架け橋 Kakehashi") },
                actions = {
                    Row {
                        TextButton(onClick = { navController.navigate(HISTORY) }) { Text("Historique") }
                        TextButton(onClick = { navController.navigate(LISTS) }) { Text("Listes") }
                        TextButton(onClick = { navController.navigate(SETTINGS) }) { Text("Paramètres") }
                    }
                },
            )
        },
    ) { padding ->
        NavHost(navController, startDestination = SEARCH, modifier = Modifier.padding(padding)) {
            composable(SEARCH, arguments = listOf(navArgument("q") { type = NavType.StringType; defaultValue = "" })) { entry ->
                val model: SearchViewModel = viewModel(
                    factory = viewModelFactory { initializer { SearchViewModel(api, dictionary) { signedIn } } },
                )
                SearchScreen(
                    viewModel = model,
                    initialQuery = entry.arguments?.getString("q").orEmpty(),
                    onOpenWord = { id -> navController.navigate("word/$id") },
                )
            }
            composable(WORD) { entry ->
                val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                WordScreen(dictionary, api, id, signedIn = signedIn, onSignIn = signIn)
            }
            composable(HISTORY) {
                HistoryScreen(
                    api = api,
                    signedIn = signedIn,
                    onSignIn = signIn,
                    onOpenSearch = { query -> navController.navigate("search?q=${Uri.encode(query)}") },
                )
            }
            composable(LISTS) {
                ListsScreen(
                    api = api,
                    signedIn = signedIn,
                    onSignIn = signIn,
                    onOpenList = { id -> navController.navigate("list/$id") },
                )
            }
            composable(LIST) { entry ->
                val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                ListDetailScreen(api, id, onOpenWord = { wordId -> navController.navigate("word/$wordId") })
            }
            composable(LOGIN) {
                AccountScreen(api, settings, onSignedIn = {
                    signedIn = true
                    navController.popBackStack()
                })
            }
            composable(SETTINGS) {
                SettingsScreen(
                    settings = settings,
                    api = api,
                    onSaved = { navController.popBackStack() },
                    onSignedOut = { signedIn = false; navController.popBackStack() },
                )
            }
        }
    }
}
