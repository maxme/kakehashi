package org.kakehashi.android.data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

/**
 * The offline dictionary: dictionary.db, shipped inside the APK. Android cannot read an asset as a
 * file, so it is copied once to the app's files folder (again only when the APK's copy changes).
 */
class OfflineDatabase(private val context: Context) : OfflineSql {
    private val file: File by lazy { File(context.filesDir, "dictionary.db") }

    private val database: SQLiteDatabase by lazy {
        copyFromAssetsIfNeeded()
        SQLiteDatabase.openDatabase(file.path, null, SQLiteDatabase.OPEN_READONLY)
    }

    private fun copyFromAssetsIfNeeded() {
        val size = context.assets.openFd(ASSET).use { it.length }
        if (file.exists() && file.length() == size) return
        context.assets.open(ASSET).use { input ->
            file.outputStream().use { output -> input.copyTo(output) }
        }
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

    companion object {
        const val ASSET = "dictionary.db"
    }
}
