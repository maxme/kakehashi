package org.kakehashi.android

import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.kakehashi.android.data.KakehashiApi
import org.kakehashi.android.data.loadPreferences
import org.kakehashi.android.data.mergeLocalLists
import org.kakehashi.android.data.pushPreferences
import org.kakehashi.android.data.LocalDatabase
import org.kakehashi.android.data.LocalStore
import org.kakehashi.android.data.OfflineDatabase
import org.kakehashi.android.data.OfflineDictionary
import org.kakehashi.android.data.ServerSettings
import org.kakehashi.android.ui.AccountScreen
import org.kakehashi.android.ui.ThemeScreen
import org.kakehashi.android.ui.argotThemes
import org.kakehashi.android.ui.CompareScreen
import org.kakehashi.android.ui.HistoryScreen
import org.kakehashi.android.ui.VocabularyScreen
import org.kakehashi.android.ui.KakehashiTheme
import org.kakehashi.android.ui.KanjiScreen
import org.kakehashi.android.ui.LicensesScreen
import org.kakehashi.android.ui.ListDetailScreen
import org.kakehashi.android.ui.ListsScreen
import org.kakehashi.android.ui.SearchScreen
import org.kakehashi.android.ui.SearchViewModel
import org.kakehashi.android.ui.SettingsScreen
import org.kakehashi.android.ui.WordScreen
import org.kakehashi.android.ui.BarPage
import org.kakehashi.android.ui.KakehashiBar
import org.kakehashi.android.ui.isDark
import org.kakehashi.android.ui.paper

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val settings = ServerSettings(applicationContext)
        val api = KakehashiApi(
            serverUrl = { settings.serverUrl },
            sessionCookie = { settings.sessionCookie },
        )
        val dictionary = OfflineDictionary(OfflineDatabase(applicationContext))
        val store = LocalStore(LocalDatabase(applicationContext))
        setContent {
            KakehashiApp(
                api = api,
                dictionary = dictionary,
                store = store,
                settings = settings,
                // The app draws behind the system bars; their icons follow the app's theme, not the phone's.
                onDarkTheme = { dark ->
                    val style = SystemBarStyle.auto(Color.Transparent.toArgb(), Color.Transparent.toArgb()) { dark }
                    enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
                },
            )
        }
    }
}

private const val SEARCH = "search?q={q}"
private const val WORD = "word/{id}"
private const val VOCABULARY = "vocabulary"
private const val THEME = "vocabulary/{slug}"
private const val HISTORY = "history"
private const val LISTS = "lists"
private const val LIST = "list/{id}"
private const val LOGIN = "login"
private const val SETTINGS = "settings"
private const val LICENCES = "licences"
private const val KANJI = "kanji/{code}"
private const val COMPARE = "compare?a={a}&b={b}"

private fun compareRoute(a: String, b: String) = "compare?a=${Uri.encode(a)}&b=${Uri.encode(b)}"

/** The title of a page in the bar; null on the search page, which shows the app's name. */
private fun pageTitle(route: String): String? = when (route) {
    WORD -> "Mot"
    KANJI -> "Kanji"
    COMPARE -> "Comparaison"
    VOCABULARY -> "Explorer"
    THEME -> "Explorer"
    HISTORY -> "Historique"
    LISTS -> "Listes"
    LIST -> "Liste"
    SETTINGS -> "Réglages"
    LOGIN -> "Compte"
    LICENCES -> "Licences"
    else -> null
}

@Composable
fun KakehashiApp(api: KakehashiApi, dictionary: OfflineDictionary, store: LocalStore, settings: ServerSettings, onDarkTheme: (Boolean) -> Unit = {}) {
    val navController = rememberNavController()
    // Read by the theme; changed from the settings screen so the whole app repaints at once.
    var themeMode by remember { mutableStateOf(settings.themeMode) }
    var paletteKey by remember { mutableStateOf(settings.palette) }
    var wordFont by remember { mutableStateOf(settings.wordFont) }
    var exampleFont by remember { mutableStateOf(settings.exampleFont) }
    // The EN / FR switch of the header, as on every page of the web app.
    var glossLang by remember { mutableStateOf(settings.glossLang) }
    val scope = rememberCoroutineScope()
    // Brings the account's preferences into the states above (the account's win when it has any), and
    // saves each later change of this phone to the account. Signed out, nothing leaves the phone.
    fun reloadPreferences() {
        scope.launch {
            runCatching { withContext(Dispatchers.IO) { api.loadPreferences(settings) } }
            themeMode = settings.themeMode
            paletteKey = settings.palette
            wordFont = settings.wordFont
            exampleFont = settings.exampleFont
            glossLang = settings.glossLang
        }
    }
    LaunchedEffect(Unit) {
        settings.onPreferenceChanged = {
            scope.launch { withContext(Dispatchers.IO) { api.pushPreferences(settings) } }
        }
        reloadPreferences()
    }
    val backStack by navController.currentBackStackEntryAsState()
    val route = backStack?.destination?.route.orEmpty()

    // The bar keeps search one tap away from every screen, as the web header does.
    fun open(target: String) {
        navController.navigate(target) {
            popUpTo(SEARCH) { inclusive = false }
            launchSingleTop = true
        }
    }

    val dark = isDark(themeMode)
    LaunchedEffect(dark) { onDarkTheme(dark) }
    KakehashiTheme(themeMode, paletteKey, wordFont, exampleFont) {
        Scaffold(
            modifier = Modifier.fillMaxSize().paper(),
            containerColor = Color.Transparent,
            contentColor = MaterialTheme.colorScheme.onBackground,
            topBar = {
                KakehashiBar(
                    title = pageTitle(route),
                    current = when (route) {
                        SEARCH -> BarPage.SEARCH
                        VOCABULARY, THEME -> BarPage.VOCABULARY
                        HISTORY -> BarPage.HISTORY
                        LISTS, LIST -> BarPage.LISTS
                        SETTINGS, LOGIN, LICENCES -> BarPage.SETTINGS
                        else -> null
                    },
                    onBack = { navController.popBackStack() },
                    onOpen = { page ->
                        open(
                            when (page) {
                                BarPage.SEARCH -> "search?q="
                                BarPage.VOCABULARY -> VOCABULARY
                                BarPage.HISTORY -> HISTORY
                                BarPage.LISTS -> LISTS
                                BarPage.SETTINGS -> SETTINGS
                            },
                        )
                    },
                )
            },
        ) { padding ->
            NavHost(navController, startDestination = SEARCH, modifier = Modifier.padding(padding).consumeWindowInsets(padding).imePadding()) {
                composable(SEARCH, arguments = listOf(navArgument("q") { type = NavType.StringType; defaultValue = "" })) { entry ->
                    val model: SearchViewModel = viewModel(
                        factory = viewModelFactory { initializer { SearchViewModel(dictionary, store) { settings.glossLang } } },
                    )
                    val initialQuery = entry.arguments?.getString("q").orEmpty()
                    val openKanji = { literal: String -> navController.navigate("kanji/${literal.codePointAt(0)}") }
                    // On wide screens the word opens beside the results; on phones it is a page of its own.
                    BoxWithConstraints(Modifier.fillMaxSize()) {
                        if (maxWidth >= 720.dp) {
                            var chosen by remember { mutableStateOf<Int?>(null) }
                            Row(Modifier.fillMaxSize()) {
                                SearchScreen(
                                    viewModel = model,
                                    initialQuery = initialQuery,
                                    onOpenWord = { id -> chosen = id },
                                    onOpenKanji = openKanji,
                                    onCompare = { a, b -> navController.navigate(compareRoute(a, b)) },
                                    modifier = Modifier.weight(0.4f),
                                )
                                Box(Modifier.weight(0.6f).fillMaxSize()) {
                                    chosen?.let { id ->
                                        WordScreen(dictionary, store, api, id, settings, onOpenKanji = openKanji, onOpenWord = { chosen = it })
                                    }
                                }
                            }
                        } else {
                            SearchScreen(
                                viewModel = model,
                                initialQuery = initialQuery,
                                onOpenWord = { id -> navController.navigate("word/$id") },
                                onOpenKanji = { literal -> navController.navigate("kanji/${literal.codePointAt(0)}") },
                                onCompare = { a, b -> navController.navigate(compareRoute(a, b)) },
                            )
                        }
                    }
                }
                composable(COMPARE, arguments = listOf(navArgument("a") { type = NavType.StringType; defaultValue = "" }, navArgument("b") { type = NavType.StringType; defaultValue = "" })) { entry ->
                    CompareScreen(
                        dictionary,
                        entry.arguments?.getString("a").orEmpty(),
                        entry.arguments?.getString("b").orEmpty(),
                        settings,
                    )
                }
                composable(WORD) { entry ->
                    val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                    WordScreen(
                        dictionary, store, api, id, settings,
                        onOpenKanji = { literal -> navController.navigate("kanji/${literal.codePointAt(0)}") },
                        onOpenWord = { wordId -> navController.navigate("word/$wordId") },
                    )
                }
                composable(VOCABULARY) {
                    VocabularyScreen(lang = glossLang, onOpenTheme = { slug -> navController.navigate("vocabulary/$slug") })
                }
                composable(THEME) { entry ->
                    val theme = argotThemes.firstOrNull { it.slug == entry.arguments?.getString("slug") }
                    if (theme != null) ThemeScreen(
                        theme = theme,
                        dictionary = dictionary,
                        store = store,
                        api = api,
                        settings = settings,
                        lang = glossLang,
                        onOpenWord = { id -> navController.navigate("word/$id") },
                        onOpenSearch = { query -> navController.navigate("search?q=${Uri.encode(query)}") },
                    )
                }
                composable(HISTORY) {
                    HistoryScreen(
                        store = store,
                        onOpenSearch = { query -> navController.navigate("search?q=${Uri.encode(query)}") },
                    )
                }
                composable(LISTS) {
                    ListsScreen(
                        store = store,
                        api = api,
                        settings = settings,
                        onOpenList = { id -> navController.navigate("list/$id") },
                    )
                }
                composable(LIST) { entry ->
                    val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                    ListDetailScreen(
                        store = store,
                        dictionary = dictionary,
                        api = api,
                        settings = settings,
                        listId = id,
                        onOpenWord = { wordId -> navController.navigate("word/$wordId") },
                    )
                }
                composable(LICENCES) { LicensesScreen() }
                composable(KANJI) { entry ->
                    val code = entry.arguments?.getString("code")?.toIntOrNull() ?: 0
                    KanjiScreen(
                        dictionary = dictionary,
                        literal = String(Character.toChars(code)),
                        settings = settings,
                        onOpenWord = { wordId -> navController.navigate("word/$wordId") },
                        onOpenKanji = { literal -> navController.navigate("kanji/${literal.codePointAt(0)}") },
                    )
                }
                composable(LOGIN) {
                    val scope = rememberCoroutineScope()
                    AccountScreen(api, settings, onSignedIn = {
                        // Like the web app, what was saved before sign-in joins the account.
                        scope.launch {
                            runCatching { withContext(Dispatchers.IO) { api.mergeLocalLists(store) } }
                            reloadPreferences()
                            navController.popBackStack()
                        }
                    })
                }
                composable(SETTINGS) {
                    SettingsScreen(
                        settings = settings,
                        api = api,
                        onSaved = { navController.popBackStack() },
                        onSignedOut = { navController.popBackStack() },
                        onSignIn = { navController.navigate(LOGIN) },
                        onThemeChange = { themeMode = it },
                        onOpenLicences = { navController.navigate(LICENCES) },
                        onPaletteChange = { paletteKey = it },
                        onWordFontChange = { wordFont = it },
                        onExampleFontChange = { exampleFont = it },
                    )
                }
            }
        }
    }
}
