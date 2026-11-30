package org.kakehashi.android.data

/** One row of a query: column name to value (null for SQL NULL). */
typealias Row = Map<String, String?>

/** Read-only SQL over the offline dictionary, with the values as text (all the app needs). */
interface OfflineSql {
    fun rows(sql: String, args: List<String> = emptyList()): List<Row>
}
