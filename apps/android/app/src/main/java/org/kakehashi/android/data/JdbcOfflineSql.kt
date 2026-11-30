package org.kakehashi.android.data

import java.sql.DriverManager

/** The same SQL over a plain JDBC SQLite file, for the unit tests on the JVM. */
class JdbcOfflineSql(path: String) : OfflineSql {
    private val connection = DriverManager.getConnection("jdbc:sqlite:$path")

    override fun rows(sql: String, args: List<String>): List<Row> {
        connection.prepareStatement(sql).use { statement ->
            args.forEachIndexed { i, value -> statement.setString(i + 1, value) }
            statement.executeQuery().use { rs ->
                val meta = rs.metaData
                val result = ArrayList<Row>()
                while (rs.next()) {
                    result.add((1..meta.columnCount).associate { c -> meta.getColumnLabel(c) to rs.getString(c) })
                }
                return result
            }
        }
    }
}
