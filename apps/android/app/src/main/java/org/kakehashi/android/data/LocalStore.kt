package org.kakehashi.android.data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

/** Read and write SQL over the reader's own database (lists and history, kept on the phone). */
interface LocalSql {
    fun rows(sql: String, args: List<String> = emptyList()): List<Row>
    fun exec(sql: String, args: List<String> = emptyList())
}

/**
 * Lists and search history, stored on the phone in user.db: they work offline and need no account.
 * (The server is only used if the reader signs in to sync, which is not built yet.)
 */
class LocalStore(private val sql: LocalSql) {

    init {
        sql.exec("CREATE TABLE IF NOT EXISTS lists(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, created_at INTEGER NOT NULL)")
        sql.exec("CREATE TABLE IF NOT EXISTS list_items(list_id INTEGER NOT NULL, entry_id INTEGER NOT NULL, added_at INTEGER NOT NULL, PRIMARY KEY(list_id, entry_id))")
        sql.exec("CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY AUTOINCREMENT, query TEXT NOT NULL, lang TEXT NOT NULL, created_at INTEGER NOT NULL)")
        if (sql.rows("SELECT id FROM lists LIMIT 1").isEmpty()) createList(DEFAULT_LIST, now = 0)
    }

    fun lists(): List<ListSummary> = sql.rows(
        """SELECT l.id, l.name, (SELECT count(*) FROM list_items i WHERE i.list_id = l.id) AS count
           FROM lists l ORDER BY l.id""",
    ).map { ListSummary(id = it.getValue("id")!!.toInt(), name = it.getValue("name").orEmpty(), isDefault = it["name"] == DEFAULT_LIST, count = it.getValue("count")!!.toInt()) }

    fun createList(name: String, now: Long = System.currentTimeMillis()): Int {
        sql.exec("INSERT INTO lists(name, created_at) VALUES (?, ?)", listOf(name.trim(), now.toString()))
        return sql.rows("SELECT last_insert_rowid() AS id").first().getValue("id")!!.toInt()
    }

    /** The ids of the words in a list, most recently added first. */
    fun entryIds(listId: Int): List<Int> = sql.rows(
        "SELECT entry_id FROM list_items WHERE list_id = ? ORDER BY added_at DESC, entry_id DESC",
        listOf(listId.toString()),
    ).map { it.getValue("entry_id")!!.toInt() }

    /** The lists that hold a word. */
    fun listsContaining(entryId: Int): Set<Int> = sql.rows(
        "SELECT list_id FROM list_items WHERE entry_id = ?", listOf(entryId.toString()),
    ).map { it.getValue("list_id")!!.toInt() }.toSet()

    fun add(listId: Int, entryId: Int, now: Long = System.currentTimeMillis()) {
        sql.exec(
            "INSERT OR IGNORE INTO list_items(list_id, entry_id, added_at) VALUES (?, ?, ?)",
            listOf(listId.toString(), entryId.toString(), now.toString()),
        )
    }

    fun remove(listId: Int, entryId: Int) {
        sql.exec("DELETE FROM list_items WHERE list_id = ? AND entry_id = ?", listOf(listId.toString(), entryId.toString()))
    }

    fun deleteList(listId: Int) {
        sql.exec("DELETE FROM list_items WHERE list_id = ?", listOf(listId.toString()))
        sql.exec("DELETE FROM lists WHERE id = ? AND name <> ?", listOf(listId.toString(), DEFAULT_LIST))
    }

    fun recordSearch(query: String, lang: String, now: Long = System.currentTimeMillis()) {
        sql.exec("INSERT INTO history(query, lang, created_at) VALUES (?, ?, ?)", listOf(query.trim(), lang, now.toString()))
        // Keep the most recent 200 searches.
        sql.exec("DELETE FROM history WHERE id NOT IN (SELECT id FROM history ORDER BY id DESC LIMIT 200)")
    }

    /** The recent searches, newest first (a query searched again is listed once, at its latest use). */
    /** The reader's searches, newest first, each query once (with the language and time of its latest search). */
    fun history(limit: Int = 50): List<HistoryEntry> = sql.rows(
        """SELECT query, lang, created_at FROM history
           WHERE id IN (SELECT MAX(id) FROM history GROUP BY query)
           ORDER BY id DESC LIMIT ?""",
        listOf(limit.toString()),
    ).mapNotNull { row ->
        val query = row["query"] ?: return@mapNotNull null
        HistoryEntry(query, row["lang"].orEmpty(), row["created_at"]?.toLongOrNull() ?: 0L)
    }

    fun clearHistory() = sql.exec("DELETE FROM history")

    companion object {
        const val DEFAULT_LIST = "Favoris"
    }

    /** One of the reader's searches on the phone: its query, the gloss language, and when (epoch millis). */
    data class HistoryEntry(val query: String, val lang: String, val createdAt: Long)
}

/** The reader's database, in the app's files folder; created on first use. */
class LocalDatabase(context: Context) : LocalSql {
    private val file = File(context.filesDir, "user.db")
    private val database: SQLiteDatabase by lazy {
        SQLiteDatabase.openOrCreateDatabase(file, null)
    }

    override fun rows(sql: String, args: List<String>): List<Row> {
        database.rawQuery(sql, args.toTypedArray()).use { cursor ->
            val names = cursor.columnNames
            val result = ArrayList<Row>(cursor.count)
            while (cursor.moveToNext()) {
                result.add(names.associateWith { name ->
                    val index = cursor.getColumnIndexOrThrow(name)
                    if (cursor.isNull(index)) null else cursor.getString(index)
                })
            }
            return result
        }
    }

    override fun exec(sql: String, args: List<String>) {
        database.execSQL(sql, args.toTypedArray())
    }
}
