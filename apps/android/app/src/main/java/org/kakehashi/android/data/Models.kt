package org.kakehashi.android.data

import kotlinx.serialization.Serializable

/** One sense as the search returns it: parts of speech, glosses in the requested language. */
@Serializable
data class SearchSense(
    val partsOfSpeech: List<String> = emptyList(),
    val misc: List<String> = emptyList(),
    val glosses: List<String> = emptyList(),
    val machineModel: String? = null,
    val info: String? = null,
)

/** A word in a search result (the list shows these, the word page loads the details). */
@Serializable
data class SearchResult(
    val id: Int,
    val kanji: List<String> = emptyList(),
    val readings: List<String> = emptyList(),
    val senses: List<SearchSense> = emptyList(),
    val glossLang: String = "en",
    val rank: Int = 1000,
    val jlpt: Int? = null,
    val frequency: Int? = null,
    /** The dictionary form an inflected query comes from (食べなかった → 食べる); null for a direct match. */
    val formOf: String? = null,
)

@Serializable
data class SearchResponse(val results: List<SearchResult> = emptyList())

/** A word's details: all its forms, senses, example sentences and kanji. */
@Serializable
data class EntryDetails(
    val id: Int,
    val rank: Int = 1000,
    val jlpt: Int? = null,
    val kanji: List<KanjiForm> = emptyList(),
    val readings: List<ReadingForm> = emptyList(),
    val senses: Map<String, List<FullSense>> = emptyMap(),
    val kanjiInfo: List<KanjiInfo> = emptyList(),
    val sentences: List<ExampleSentence> = emptyList(),
    val frequencies: List<Frequency> = emptyList(),
    val expressions: List<Expression> = emptyList(),
    /** Where the reading of each kanji group is (JmdictFurigana); null when the word has none. */
    val furigana: List<FuriganaSegment>? = null,
)

@Serializable
data class FuriganaSegment(val text: String, val reading: String? = null)

@Serializable
data class KanjiForm(val text: String, val info: List<String> = emptyList())

@Serializable
data class ReadingForm(
    val text: String,
    val romaji: String = "",
    val noKanji: Boolean = false,
    val restrictTo: List<String> = emptyList(),
)

@Serializable
data class FullSense(
    val partsOfSpeech: List<String> = emptyList(),
    val fields: List<String> = emptyList(),
    val misc: List<String> = emptyList(),
    val info: String? = null,
    val glosses: List<String> = emptyList(),
    val machineModel: String? = null,
)

@Serializable
data class KanjiInfo(
    val literal: String,
    val meanings: List<String> = emptyList(),
    val onReadings: List<String> = emptyList(),
    val kunReadings: List<String> = emptyList(),
    /** SVG path data of each stroke, in drawing order (KanjiVG). */
    val strokes: List<String> = emptyList(),
)

@Serializable
data class ExampleSentence(
    val id: Int,
    val ja: String,
    val en: String? = null,
    val fr: String? = null,
    val frModel: String? = null,
    /** Reading of each segment of `ja` (Tatoeba sentences with a furigana); null when there is none. */
    val furigana: List<FuriganaSegment>? = null,
)

@Serializable
data class Frequency(val source: String, val rank: Int, val usage: Double? = null)

@Serializable
data class Expression(
    val id: Int,
    val kanji: String? = null,
    val reading: String,
    val gloss: String? = null,
)

/** A kanji's page, read from the offline database (not sent over the network). */
data class KanjiDetail(
    val literal: String,
    val meanings: List<String>,
    val onReadings: List<String>,
    val kunReadings: List<String>,
    /** Readings used only in names (nanori), as KANJIDIC lists them. */
    val nanori: List<String> = emptyList(),
    val jlpt: Int?,
    val grade: Int?,
    val strokeCount: Int?,
    /** Rank among the most frequent kanji in newspapers (KANJIDIC2), null when not ranked. */
    val frequency: Int? = null,
    /** SVG path data of each stroke, in drawing order (KanjiVG). */
    val strokes: List<String>,
    val components: List<String>,
    /** How the kanji is built from its components, null when not recorded. */
    val tree: ComponentNode? = null,
    val words: List<SearchResult>,
)

/** A node of a kanji's decomposition: an element, and the parts it is made of. */
@Serializable
data class ComponentNode(
    val element: String,
    /** For a variant form (⺨), the character it stands for (犬). */
    val original: String? = null,
    val position: String? = null,
    val children: List<ComponentNode> = emptyList(),
)

/** One of the reader's lists, with how many words it holds. */
@Serializable
data class ListSummary(val id: Int, val name: String, val isDefault: Boolean = false, val count: Int = 0)

/** A word in a list: its first kanji form and first reading, for display. */
@Serializable
data class Headword(
    val entryId: Int,
    val kanji: String? = null,
    val reading: String,
    /** The first gloss in the reader's language, and the badges of the word (commonness, JLPT, frequency). */
    val gloss: String? = null,
    val rank: Int = 1000,
    val jlpt: Int? = null,
    val frequency: Int? = null,
)

@Serializable
data class AuthUser(val name: String = "", val email: String = "")

/** The signed-in account's profile, as the profile page of the web shows it. */
data class AccountProfile(val name: String, val email: String, val isAdmin: Boolean, val memberSince: Long?)

/** One of the reader's searches, newest first. */
@Serializable
data class SearchHistoryItem(val id: Int, val query: String, val lang: String? = null, val createdAt: String = "")

/** The reader's WaniKani connection, as the server reports it (read only). */
@Serializable
data class WaniKaniStatus(
    val connected: Boolean = false,
    val username: String? = null,
    val lastError: String? = null,
    val items: Int = 0,
)

@Serializable
data class WaniKaniConnected(val username: String)

@Serializable
data class WaniKaniSynced(val items: Int = 0)
