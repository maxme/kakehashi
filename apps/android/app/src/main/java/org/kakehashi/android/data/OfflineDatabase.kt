package org.kakehashi.android.data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File
import java.io.IOException

/**
 * The offline dictionary: dictionary.db, shipped inside the APK. Android cannot read an asset as a
 * file, so it is copied once to the app's files folder, and again only after the app is installed or
 * updated. The asset is not opened as a file descriptor: the APK compresses it, and that call fails.
 */
class OfflineDatabase(private val context: Context) : OfflineSql {
    private val file: File by lazy { File(context.filesDir, "dictionary.db") }
    private val marker: File by lazy { File(context.filesDir, "dictionary.version") }

    private val database: SQLiteDatabase by lazy {
        copyFromAssetsIfNeeded()
        SQLiteDatabase.openDatabase(file.path, null, SQLiteDatabase.OPEN_READONLY)
    }

    private fun copyFromAssetsIfNeeded() {
        val installed = context.packageManager.getPackageInfo(context.packageName, 0).lastUpdateTime.toString()
        if (file.exists() && marker.exists() && marker.readText() == installed) return
        // Copy to a partial file first, so an interrupted copy never leaves a broken dictionary.
        val partial = File(context.filesDir, "dictionary.db.partial")
        context.assets.open(ASSET).use { input ->
            partial.outputStream().use { output -> input.copyTo(output) }
        }
        file.delete()
        if (!partial.renameTo(file)) throw IOException("could not install the offline dictionary")
        marker.writeText(installed)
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
