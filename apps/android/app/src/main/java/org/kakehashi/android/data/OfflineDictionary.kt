package org.kakehashi.android.data

import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import java.text.Normalizer

/**
 * Search and word pages without a network, over dictionary.db (see packages/importer, export-sqlite).
 * Results have the same shape as the server's, so the screens do not care where they come from.
 */
class OfflineDictionary(private val sql: OfflineSql) {

    /** Words matching what was typed: kana or kanji, romaji read as hiragana, or a word of the gloss. */
    fun search(query: String, lang: String, limit: Int = 30): List<SearchResult> {
        val q = query.trim()
        if (q.isEmpty()) return emptyList()
        val ids = LinkedHashSet<Int>()
        // The dictionary form each inflected match comes from (食べなかった → 食べる), for the result badge.
        val forms = HashMap<Int, String>()
        // Adds the words an inflected form may come from, but not those already found directly.
        fun addDeinflected(form: String) {
            val direct = ids.toHashSet()
            ids += deinflectedIds(form, limit - ids.size, forms)
            forms.keys.removeAll(direct)
        }
        val japanese = Kana.katakanaToHiragana(q)
        if (isJapanese(q)) {
            ids += idsOf(exactJapanese(q, japanese), limit)
            if (ids.size < limit) addDeinflected(q)
            if (ids.size < limit) ids += idsOf(prefixJapanese(q, japanese), limit - ids.size)
        } else {
            // A gloss equal to the query comes before a romaji reading (chien: 犬 before ちえん → 遅延), as on the web.
            ids += idsOf(exactGloss(q, lang), limit)
            Kana.hiraganaHint(q)?.let { reading ->
                ids += idsOf(exactReading(reading), limit)
                if (ids.size < limit) addDeinflected(reading)
                if (ids.size < limit) ids += idsOf(prefixJapanese(q, reading), limit - ids.size)
                if (ids.size < limit) ids += idsOf(looseReading(Kana.looseKana(reading)), limit - ids.size)
            }
        }
        if (ids.size < limit) ids += idsOf(glossMatches(q, lang), limit - ids.size)
        if (ids.isEmpty()) return emptyList()
        return resultsFor(ids.toList(), lang).map { result -> forms[result.id]?.let { result.copy(formOf = it) } ?: result }
    }

    /**
     * The words that have every filter, most frequent first, when the search is only "#filter" words (the
     * web lists them the same way). Entries are read in rank order, in batches, until enough of them match.
     */
    fun byFilters(filters: Set<SearchFilter>, lang: String, limit: Int = 30): List<SearchResult> {
        val found = ArrayList<SearchResult>()
        var afterRank = Int.MIN_VALUE
        var afterId = Int.MIN_VALUE
        // SQL keeps only the words that may have the filters; the Kotlin test below still decides each one.
        val candidates = candidateSql(filters)
        repeat(FILTER_SCAN_BATCHES) {
            val rows = sql.rows(
                "SELECT e.id, e.rank FROM entries e WHERE (e.rank, e.id) > ($afterRank, $afterId)${candidates.where} ORDER BY e.rank, e.id LIMIT $FILTER_BATCH",
                candidates.args,
            )
            if (rows.isEmpty()) return found.take(limit)
            afterRank = rows.last().getValue("rank")!!.toInt()
            afterId = rows.last().getValue("id")!!.toInt()
            found += withFilters(resultsFor(idsOf(rows, rows.size), lang), filters)
            if (found.size >= limit) return found.take(limit)
        }
        return found.take(limit)
    }

    /**
     * The results that have every filter. The filters test the tags of all the senses, as the SQL candidates
     * do: a sense without a gloss in the language shown still counts, so #id finds 犬猿の仲 in French too.
     */
    fun withFilters(results: List<SearchResult>, filters: Set<SearchFilter>): List<SearchResult> {
        if (filters.isEmpty()) return results
        val tags = tagsOf(results.map { it.id })
        return results.filter { result -> filters.all { it.matches(result.copy(senses = tags[result.id].orEmpty())) } }
    }

    /** The part-of-speech and misc tags of every sense of some entries, whatever the gloss language shown. */
    private fun tagsOf(ids: List<Int>): Map<Int, List<SearchSense>> {
        if (ids.isEmpty()) return emptyMap()
        return sql.rows(
            "SELECT entry_id, pos, misc FROM senses WHERE entry_id IN (${ids.joinToString(",")}) ORDER BY entry_id, position",
        ).groupBy(
            { it.getValue("entry_id")!!.toInt() },
            { SearchSense(partsOfSpeech = splitList(it["pos"]), misc = splitList(it["misc"])) },
        )
    }

    /**
     * The SQL conditions that every word with the filters meets: a superset of what [SearchFilter.matches]
     * keeps (its tag, as a substring of the stored part of speech or misc tags), so the test stays exact.
     */
    private fun candidateSql(filters: Set<SearchFilter>): Candidates {
        if (filters.isEmpty()) return Candidates("", emptyList())
        val clauses = filters.map { filter ->
            when (filter) {
                SearchFilter.COMMON -> "e.rank < 1000"
                SearchFilter.JLPT1 -> "e.jlpt = 1"
                SearchFilter.JLPT2 -> "e.jlpt = 2"
                SearchFilter.JLPT3 -> "e.jlpt = 3"
                SearchFilter.JLPT4 -> "e.jlpt = 4"
                SearchFilter.JLPT5 -> "e.jlpt = 5"
                SearchFilter.EXPRESSION -> senseHas("pos", "exp")
                SearchFilter.NOUN -> senseHas("pos", "n")
                SearchFilter.VERB -> senseHas("pos", "v")
                SearchFilter.ADJECTIVE -> senseHas("pos", "adj-")
                SearchFilter.ADVERB -> senseHas("pos", "adv")
                SearchFilter.YOJI -> senseHas("misc", "yoji")
                SearchFilter.IDIOM -> senseHas("misc", "id") + " AND " + senseHas("pos", "exp")
                SearchFilter.PROVERB -> senseHas("misc", "proverb")
            }
        }
        return Candidates(" AND " + clauses.joinToString(" AND ") { "($it)" }, emptyList())
    }

    private fun senseHas(column: String, tag: String): String =
        "e.id IN (SELECT entry_id FROM senses WHERE instr($column, '$tag') > 0)"

    private class Candidates(val where: String, val args: List<String>)

    /** A kanji's page: meanings, readings, stroke paths, components and the words that use it. */
    fun kanji(literal: String, lang: String, wordLimit: Int = 30): KanjiDetail? {
        val info = sql.rows(
            "SELECT meanings_en, meanings_fr, on_readings, kun_readings, nanori, jlpt, grade, stroke_count, frequency FROM kanji_info WHERE literal = ?",
            listOf(literal),
        ).firstOrNull() ?: return null
        val strokes = strokesOf(literal)
        val components = sql.rows(
            "SELECT component FROM kanji_components WHERE literal = ? ORDER BY component", listOf(literal),
        ).mapNotNull { it["component"] }
        val ids = idsOf(
            sql.rows(
                """SELECT e.id, e.rank FROM entries e
                   WHERE e.id IN (SELECT entry_id FROM kanji_chars WHERE literal = ?)
                   ORDER BY e.rank, e.id LIMIT 200""",
                listOf(literal),
            ),
            wordLimit,
        )
        return KanjiDetail(
            literal = literal,
            meanings = splitList(info[if (lang == "fr") "meanings_fr" else "meanings_en"]),
            onReadings = splitList(info["on_readings"]),
            kunReadings = splitList(info["kun_readings"]),
            nanori = splitList(info["nanori"]),
            jlpt = info["jlpt"]?.toIntOrNull(),
            grade = info["grade"]?.toIntOrNull(),
            strokeCount = info["stroke_count"]?.toIntOrNull(),
            frequency = info["frequency"]?.toIntOrNull(),
            strokes = strokes,
            components = components,
            tree = sql.rows("SELECT tree FROM kanji_trees WHERE literal = ?", listOf(literal))
                .firstOrNull()?.get("tree")?.let { json.decodeFromString(ComponentNode.serializer(), it) },
            words = resultsFor(ids, lang),
        )
    }

    /** The headwords of some entries, in the given order (a list's words, offline). */
    fun headwords(ids: List<Int>, lang: String = "en"): List<Headword> = ids.mapNotNull { headwordOf(it, lang) }

    /** A word's details: forms, senses in both languages, kanji, furigana and example sentences. */
    fun entry(id: Int, lang: String): EntryDetails? {
        val row = sql.rows("SELECT rank, jlpt, frequency FROM entries WHERE id = ?", listOf(id.toString())).firstOrNull()
            ?: return null
        val kanji = sql.rows("SELECT text, info FROM kanji WHERE entry_id = ? ORDER BY position", listOf(id.toString()))
            .map { KanjiForm(it.getValue("text").orEmpty(), splitList(it["info"])) }
        val readings = sql.rows(
            "SELECT text, romaji, no_kanji, restrict_to FROM readings WHERE entry_id = ? ORDER BY position",
            listOf(id.toString()),
        ).map {
            ReadingForm(
                text = it.getValue("text").orEmpty(),
                romaji = it.getValue("romaji").orEmpty(),
                noKanji = it["no_kanji"] == "1",
                restrictTo = splitList(it["restrict_to"]),
            )
        }
        val own = sensesOf(listOf(id)).getOrDefault(id, emptyMap()).values.toList()
        val kanjiInfo = kanji.flatMap { it.text.map(Char::toString) }.distinct().mapNotNull { literal ->
            sql.rows(
                "SELECT meanings_en, meanings_fr, on_readings, kun_readings FROM kanji_info WHERE literal = ?",
                listOf(literal),
            ).firstOrNull()?.let { info ->
                KanjiInfo(
                    literal = literal,
                    meanings = splitList(info[if (lang == "fr") "meanings_fr" else "meanings_en"]),
                    onReadings = splitList(info["on_readings"]),
                    kunReadings = splitList(info["kun_readings"]),
                    strokes = strokesOf(literal),
                )
            }
        }
        val main = kanji.firstOrNull()?.text
        val shownReading = readings.firstOrNull { it.restrictTo.isEmpty() || (main != null && main in it.restrictTo) }?.text
        return EntryDetails(
            id = id,
            rank = row["rank"]?.toIntOrNull() ?: 1000,
            jlpt = row["jlpt"]?.toIntOrNull(),
            kanji = kanji,
            readings = readings,
            senses = mapOf(
                "en" to own.filter { it.en.isNotEmpty() || it.partsOfSpeech.isNotEmpty() }.map { it.toFull("en") },
                "fr" to own.filter { it.fr.isNotEmpty() }.map { it.toFull("fr") },
            ),
            kanjiInfo = kanjiInfo,
            sentences = sentencesOf(id),
            frequencies = row["frequency"]?.toIntOrNull()?.let { listOf(Frequency("best", it, null)) }.orEmpty(),
            expressions = main?.let { expressionsOf(id, it, lang) }.orEmpty(),
            furigana = if (main != null && shownReading != null) furiganaOf(main, shownReading) else null,
        )
    }

    // ---- queries -------------------------------------------------------------------------------

    private fun exactJapanese(q: String, hiragana: String): List<Row> = sql.rows(
        """SELECT e.id, e.rank FROM entries e
           WHERE e.id IN (SELECT entry_id FROM kanji WHERE text = ?)
              OR e.id IN (SELECT entry_id FROM readings WHERE hiragana = ?)
           ORDER BY e.rank, e.id LIMIT 200""",
        listOf(q, hiragana),
    )

    private fun prefixJapanese(q: String, hiragana: String): List<Row> = sql.rows(
        """SELECT e.id, e.rank FROM entries e
           WHERE e.id IN (SELECT entry_id FROM kanji WHERE text >= ? AND text < ?)
              OR e.id IN (SELECT entry_id FROM readings WHERE hiragana >= ? AND hiragana < ?)
           ORDER BY e.rank, e.id LIMIT 200""",
        listOf(q, prefixEnd(q), hiragana, prefixEnd(hiragana)),
    )

    /**
     * The words that an inflected form may come from (おちた → 落ちる, 食べなかった → 食べる), as the web finds
     * them: a candidate must have the word's part of speech. Fewest inflections first, then most common.
     */
    private fun deinflectedIds(form: String, limit: Int, formOf: MutableMap<Int, String>? = null): List<Int> {
        val candidates = Deinflect.deinflect(form).filter { it.reasons.isNotEmpty() }
        if (candidates.isEmpty()) return emptyList()
        val terms = candidates.map { it.term }.distinct()
        val kana = terms.map { Kana.katakanaToHiragana(it) }.distinct()
        val hits = sql.rows("SELECT entry_id AS id, text FROM kanji WHERE text IN (${marks(terms.size)})", terms) +
            sql.rows("SELECT entry_id AS id, hiragana AS text FROM readings WHERE hiragana IN (${marks(kana.size)})", kana)
        if (hits.isEmpty()) return emptyList()
        val ids = hits.mapNotNull { it["id"]?.toIntOrNull() }.distinct()
        val senses = sensesOf(ids)
        val fewest = HashMap<Int, Int>()
        for (hit in hits) {
            val id = hit["id"]?.toIntOrNull() ?: continue
            val text = hit["text"] ?: continue
            val pos = senses[id].orEmpty().values.flatMap { it.partsOfSpeech }
            for (c in candidates) {
                if (c.term != text && Kana.katakanaToHiragana(c.term) != text) continue
                if (!Deinflect.matchesPartOfSpeech(c.types, pos)) continue
                val best = fewest[id]
                if (best == null || c.reasons.size < best) {
                    fewest[id] = c.reasons.size
                    formOf?.put(id, c.term)
                }
            }
        }
        val ranks = sql.rows("SELECT id, rank FROM entries WHERE id IN (${ids.joinToString(",")})")
            .associate { it.getValue("id")!!.toInt() to (it["rank"]?.toIntOrNull() ?: 1000) }
        return fewest.keys
            .sortedWith(compareBy<Int>({ fewest.getValue(it) }, { ranks[it] ?: 1000 }, { it }))
            .take(limit)
    }

    private fun marks(count: Int): String = List(count) { "?" }.joinToString(",")

    /** Words whose reading has the same forgiving spelling key (see Kana.looseKana), as the web does. */
    private fun looseReading(key: String): List<Row> = sql.rows(
        """SELECT e.id, e.rank FROM entries e
           WHERE e.id IN (SELECT entry_id FROM readings WHERE loose = ?)
           ORDER BY e.rank, e.id LIMIT 200""",
        listOf(key),
    )

    private fun exactReading(hiragana: String): List<Row> = sql.rows(
        """SELECT e.id, e.rank FROM entries e
           WHERE e.id IN (SELECT entry_id FROM readings WHERE hiragana = ?)
           ORDER BY e.rank, e.id LIMIT 200""",
        listOf(hiragana),
    )

    /**
     * Words with a gloss equal to the query (no case), a trailing "(…)" aside, the most frequent first: the
     * web's order (search.ts findByGloss strips the same parentheses).
     */
    private fun exactGloss(q: String, lang: String): List<Row> = sql.rows(
        """SELECT e.id, e.rank FROM entries e
           WHERE e.id IN (SELECT entry_id FROM glosses WHERE lang = ?
                          AND (text = ? COLLATE NOCASE OR (text LIKE ? AND text LIKE '%)')))
           ORDER BY e.frequency IS NULL, e.frequency, e.rank, e.id LIMIT 200""",
        listOf(lang, q, "$q (%"),
    )

    /**
     * Words with a gloss that starts with the query, or with a word of a gloss that starts with it. Both
     * are index ranges (glosses_text, gloss_words), not scans: a LIKE with a leading % reads every gloss.
     * The order is the web's: a word of the first sense first (later = 0), then the most frequent.
     */
    private fun glossMatches(q: String, lang: String): List<Row> {
        val word = foldWord(q)
        return sql.rows(
            """SELECT e.id, e.rank FROM entries e
               WHERE e.id IN (
                 SELECT entry_id FROM glosses WHERE lang = ? AND text >= ? COLLATE NOCASE AND text < ? COLLATE NOCASE
                 UNION
                 SELECT entry_id FROM gloss_words WHERE lang = ? AND word >= ? AND word < ?)
               ORDER BY e.id IN (SELECT entry_id FROM gloss_words WHERE lang = ? AND word >= ? AND word < ? AND later = 0) DESC,
                 e.frequency IS NULL, e.frequency, e.rank, e.id LIMIT 200""",
            listOf(lang, q, prefixEnd(q), lang, word, prefixEnd(word), lang, word, prefixEnd(word)),
        )
    }

    /** The upper bound of the range of the strings that start with the prefix (for an index range). */
    private fun prefixEnd(prefix: String): String = prefix + "\uFFFF"

    /** Lowercase without accents: the form the words of gloss_words are stored in (as on the web: "mus\u00E9e" = "musee"). */
    private fun foldWord(s: String): String =
        Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "")

    private fun furiganaOf(kanji: String, reading: String): List<FuriganaSegment>? {
        val segments = sql.rows(
            "SELECT segments FROM furigana WHERE kanji = ? AND reading = ?",
            listOf(kanji, reading),
        ).firstOrNull()?.get("segments") ?: return null
        return json.decodeFromString(ListSerializer(FuriganaSegment.serializer()), segments)
    }

    private fun sentencesOf(id: Int): List<ExampleSentence> = sql.rows(
        """SELECT s.id, s.ja, s.en, s.fr, s.furigana FROM entry_sentences es JOIN sentences s ON s.id = es.sentence_id
           WHERE es.entry_id = ? ORDER BY es.verified DESC, s.id""",
        listOf(id.toString()),
    ).map {
        ExampleSentence(
            id = it.getValue("id")!!.toInt(),
            ja = it.getValue("ja").orEmpty(),
            en = it["en"],
            fr = it["fr"],
            furigana = it["furigana"]?.let { segments -> json.decodeFromString(ListSerializer(FuriganaSegment.serializer()), segments) },
        )
    }

    /**
     * Expressions (idioms, set phrases: entries tagged "exp") that contain the word's first kanji, most
     * common first, as the web lists them.
     */
    private fun expressionsOf(id: Int, mainKanji: String, lang: String): List<Expression> {
        // A word whose kanji contain mainKanji also has its first character, so the lookup starts from that one.
        val first = String(Character.toChars(mainKanji.codePointAt(0)))
        val ids = idsOf(
            sql.rows(
                """SELECT e.id, e.rank FROM entries e
                   WHERE e.id <> ? AND e.id IN (SELECT entry_id FROM kanji_chars WHERE literal = ?)
                     AND e.id IN (SELECT entry_id FROM kanji WHERE instr(text, ?) > 0)
                   ORDER BY e.rank, e.id LIMIT 200""",
                listOf(id.toString(), first, mainKanji),
            ),
            200,
        )
        val senses = sensesOf(ids)
        val found = ids.filter { e -> senses[e].orEmpty().values.any { "exp" in it.partsOfSpeech } }.take(EXPRESSION_LIMIT)
        if (found.isEmpty()) return emptyList()
        val list = found.joinToString(",")
        val kanji = sql.rows("SELECT entry_id, text FROM kanji WHERE entry_id IN ($list) ORDER BY entry_id, position")
            .groupBy { it.getValue("entry_id")!!.toInt() }
        val readings = sql.rows("SELECT entry_id, text FROM readings WHERE entry_id IN ($list) ORDER BY entry_id, position")
            .groupBy { it.getValue("entry_id")!!.toInt() }
        return found.map { e ->
            val own = senses[e].orEmpty().values
            val gloss = own.firstNotNullOfOrNull { s -> (if (lang == "fr") s.fr else s.en).firstOrNull() }
                ?: own.firstNotNullOfOrNull { it.en.firstOrNull() }
            Expression(
                id = e,
                kanji = kanji[e]?.firstOrNull()?.get("text"),
                reading = readings[e]?.firstOrNull()?.get("text").orEmpty(),
                gloss = gloss,
            )
        }
    }

    /** The stroke paths of a kanji, in drawing order (empty when the kanji has no KanjiVG drawing). */
    private fun strokesOf(literal: String): List<String> = sql.rows(
        "SELECT d FROM kanji_strokes WHERE literal = ? ORDER BY position", listOf(literal),
    ).mapNotNull { it["d"] }

    /** Every kanji's sampled strokes, read once on first use (about 6,000 kanji). */
    private val glyphPool: List<SimilarKanji.Glyph> by lazy {
        sql.rows("SELECT literal, d FROM kanji_strokes ORDER BY literal, position")
            .groupBy({ it["literal"].orEmpty() }, { it["d"].orEmpty() })
            .map { (literal, paths) -> SimilarKanji.sample(literal, paths) }
    }

    /** The kanji that look most like [literal] by stroke shape, closest first (as on the web). */
    fun similarKanji(literal: String, limit: Int = 8): List<String> {
        val paths = strokesOf(literal)
        if (paths.isEmpty()) return emptyList()
        return SimilarKanji.find(SimilarKanji.sample(literal, paths), glyphPool, limit)
    }

    private fun idsOf(rows: List<Row>, limit: Int): List<Int> =
        rows.take(limit).mapNotNull { it["id"]?.toIntOrNull() }

    private fun headwordOf(id: Int, lang: String = "en"): Headword? {
        val kanji = sql.rows("SELECT text FROM kanji WHERE entry_id = ? ORDER BY position LIMIT 1", listOf(id.toString()))
            .firstOrNull()?.get("text")
        val reading = sql.rows("SELECT text FROM readings WHERE entry_id = ? ORDER BY position LIMIT 1", listOf(id.toString()))
            .firstOrNull()?.get("text") ?: return null
        val entry = sql.rows("SELECT rank, jlpt, frequency FROM entries WHERE id = ?", listOf(id.toString())).firstOrNull()
        val gloss = sensesOf(listOf(id))[id]?.values
            ?.firstNotNullOfOrNull { sense -> (if (lang == "fr") sense.fr else sense.en).firstOrNull() }
        return Headword(
            entryId = id,
            kanji = kanji,
            reading = reading,
            gloss = gloss,
            rank = entry?.get("rank")?.toIntOrNull() ?: 1000,
            jlpt = entry?.get("jlpt")?.toIntOrNull(),
            frequency = entry?.get("frequency")?.toIntOrNull(),
        )
    }

    /** The results for some entries, in the given order, with their forms, badges and senses. */
    private fun resultsFor(ids: List<Int>, lang: String): List<SearchResult> {
        val list = ids.joinToString(",")
        val entries = sql.rows("SELECT id, rank, jlpt, frequency FROM entries WHERE id IN ($list)").associateBy { it.getValue("id")!!.toInt() }
        val kanji = sql.rows("SELECT entry_id, text FROM kanji WHERE entry_id IN ($list) ORDER BY entry_id, position")
            .groupBy { it.getValue("entry_id")!!.toInt() }
        val readings = sql.rows("SELECT entry_id, text FROM readings WHERE entry_id IN ($list) ORDER BY entry_id, position")
            .groupBy { it.getValue("entry_id")!!.toInt() }
        val senses = sensesOf(ids)
        return ids.mapNotNull { id ->
            val e = entries[id] ?: return@mapNotNull null
            val own = senses[id].orEmpty().values.toList()
            val shown = own.filter { if (lang == "fr") it.fr.isNotEmpty() else it.en.isNotEmpty() }
                .ifEmpty { own.filter { it.en.isNotEmpty() } }
            val glossLang = if (own.any { if (lang == "fr") it.fr.isNotEmpty() else it.en.isNotEmpty() }) lang else "en"
            SearchResult(
                id = id,
                kanji = kanji[id].orEmpty().mapNotNull { it["text"] },
                readings = readings[id].orEmpty().mapNotNull { it["text"] },
                senses = shown.map { s ->
                    SearchSense(
                        partsOfSpeech = s.partsOfSpeech,
                        misc = s.misc,
                        glosses = if (glossLang == "fr") s.fr else s.en,
                        info = s.info,
                    )
                },
                glossLang = glossLang,
                rank = e["rank"]?.toIntOrNull() ?: 1000,
                jlpt = e["jlpt"]?.toIntOrNull(),
                frequency = e["frequency"]?.toIntOrNull(),
            )
        }
    }

    /** The senses of some entries, by entry id then sense id, with their glosses in each language. */
    private fun sensesOf(ids: List<Int>): Map<Int, Map<Int, SenseData>> {
        if (ids.isEmpty()) return emptyMap()
        val list = ids.joinToString(",")
        val result = LinkedHashMap<Int, LinkedHashMap<Int, SenseData>>()
        sql.rows("SELECT id, entry_id, pos, misc, info FROM senses WHERE entry_id IN ($list) ORDER BY entry_id, position")
            .forEach { row ->
                val entry = row.getValue("entry_id")!!.toInt()
                val sense = row.getValue("id")!!.toInt()
                result.getOrPut(entry) { LinkedHashMap() }[sense] = SenseData(
                    partsOfSpeech = splitList(row["pos"]),
                    misc = splitList(row["misc"]),
                    info = row["info"],
                )
            }
        val glossRows = sql.rows("SELECT sense_id, entry_id, lang, text FROM glosses WHERE entry_id IN ($list) ORDER BY sense_id, position")
        for (row in glossRows) {
            val entry = row.getValue("entry_id")!!.toInt()
            val sense = result[entry]?.get(row.getValue("sense_id")!!.toInt()) ?: continue
            val text = row["text"].orEmpty()
            if (row["lang"] == "fr") sense.fr += text else sense.en += text
        }
        return result
    }

    private fun isJapanese(q: String): Boolean = q.any { it.code in 0x3040..0x30FF || it.code in 0x4E00..0x9FFF }

    private fun splitList(value: String?): List<String> =
        if (value.isNullOrEmpty()) emptyList() else value.split(SEP)

    private class SenseData(
        val partsOfSpeech: List<String>,
        val misc: List<String>,
        val info: String?,
    ) {
        val en = mutableListOf<String>()
        val fr = mutableListOf<String>()

        fun toFull(language: String) = FullSense(
            partsOfSpeech = partsOfSpeech,
            misc = misc,
            info = info,
            glosses = if (language == "fr") fr else en,
        )
    }

    companion object {
        private const val SEP = "\u001f"
        private val json = Json { ignoreUnknownKeys = true }
        private const val EXPRESSION_LIMIT = 10
        private const val FILTER_BATCH = 500
        /** About 20 000 entries: the rarest filters are found well within this, the others stop early. */
        private const val FILTER_SCAN_BATCHES = 40
    }
}
