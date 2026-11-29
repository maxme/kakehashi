package org.kakehashi.android

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.ServerSettings
import org.kakehashi.android.ui.KakehashiTheme
import org.kakehashi.android.ui.SearchScreen
import org.kakehashi.android.ui.SearchViewModel
import org.kakehashi.android.ui.SettingsScreen
import org.kakehashi.android.ui.WordScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val settings = ServerSettings(applicationContext)
        val api = KakehashiApi(serverUrl = { settings.serverUrl })
        setContent {
            KakehashiTheme {
                KakehashiApp(api = api, settings = settings)
            }
        }
    }
}

private const val SEARCH = "search"
private const val WORD = "word/{id}"
private const val SETTINGS = "settings"

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KakehashiApp(api: KakehashiApi, settings: ServerSettings) {
    val navController = rememberNavController()
    Scaffold(
        modifier = Modifier.fillMaxSize(),
        topBar = {
            TopAppBar(
                title = { Text("架け橋 Kakehashi") },
                actions = {
                    TextButton(onClick = { navController.navigate(SETTINGS) }) { Text("Paramètres") }
                },
            )
        },
    ) { padding ->
        NavHost(navController, startDestination = SEARCH, modifier = Modifier.padding(padding)) {
            composable(SEARCH) {
                val model: SearchViewModel = viewModel(
                    factory = viewModelFactory { initializer { SearchViewModel(api) } },
                )
                SearchScreen(model, onOpenWord = { id -> navController.navigate("word/$id") })
            }
            composable(WORD) { entry ->
                val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                WordScreen(api, id)
            }
            composable(SETTINGS) {
                SettingsScreen(settings, onSaved = { navController.popBackStack() })
            }
        }
    }
}
