package org.kakehashi.android.data

import kotlin.math.hypot

/**
 * Visual similarity between kanji, from their KanjiVG stroke paths. A port of
 * packages/core/src/similar-kanji.ts, so the app suggests the same kanji as the web.
 *
 * Two kanji are compared stroke by stroke, in drawing order: each stroke is sampled at evenly
 * spaced points along its length, and the distance is the mean gap between matching points.
 * Only kanji with the same number of strokes are compared.
 */
internal object SimilarKanji {
    /** Points per stroke. */
    private const val SAMPLES = 16

    /** Segments used to flatten each Bézier curve. */
    private const val CURVE_STEPS = 8

    /** Mean distance, in KanjiVG units (the glyph box is 109×109), above which kanji are not similar. */
    const val MAX_DISTANCE = 12.0

    /** A kanji's strokes, each as SAMPLES points stored as x0, y0, x1, y1… */
    class Glyph(val literal: String, val strokes: List<DoubleArray>)

    private class Point(val x: Double, val y: Double)

    fun sample(literal: String, strokePaths: List<String>): Glyph =
        Glyph(literal, strokePaths.map { resample(flattenPath(it), SAMPLES) })

    /** The kanji in [pool] that look most like [target], closest first. */
    fun find(target: Glyph, pool: List<Glyph>, limit: Int = 8): List<String> {
        val n = target.strokes.size
        if (n == 0) return emptyList()
        return pool.asSequence()
            .filter { it.literal != target.literal && it.strokes.size == n }
            .map { it.literal to glyphDistance(target, it) }
            .filter { it.second <= MAX_DISTANCE }
            .sortedBy { it.second }
            .take(limit)
            .map { it.first }
            .toList()
    }

    private fun glyphDistance(a: Glyph, b: Glyph): Double {
        var total = 0.0
        for (i in a.strokes.indices) total += strokeDistance(a.strokes[i], b.strokes[i])
        return total / a.strokes.size
    }

    /** Mean gap between matching samples; a stroke may be drawn either way, so the closer pairing counts. */
    private fun strokeDistance(a: DoubleArray, b: DoubleArray): Double {
        var forward = 0.0
        var backward = 0.0
        for (k in 0 until SAMPLES) {
            val mirror = SAMPLES - 1 - k
            forward += hypot(a[2 * k] - b[2 * k], a[2 * k + 1] - b[2 * k + 1])
            backward += hypot(a[2 * k] - b[2 * mirror], a[2 * k + 1] - b[2 * mirror + 1])
        }
        return minOf(forward, backward) / SAMPLES
    }

    private val TOKEN = Regex("[MmLlHhVvCcSsQqZz]|-?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?", RegexOption.IGNORE_CASE)

    /** Turns an SVG path of M/L/H/V/C/S/Q commands (absolute or relative) into a polyline, flattening curves. */
    private fun flattenPath(d: String): List<Point> {
        val tokens = TOKEN.findAll(d).map { it.value }.toList()
        val out = ArrayList<Point>()
        var x = 0.0
        var y = 0.0
        var cmd = ""
        // Last control point of a cubic curve, for the reflection used by S.
        var ctrl: Point? = null
        var i = 0

        fun next(): Double = tokens.getOrNull(i++)?.toDoubleOrNull() ?: 0.0
        fun isCommand(t: String): Boolean = t.any { it.isLetter() }

        while (i < tokens.size) {
            val token = tokens[i]
            if (isCommand(token)) {
                cmd = token
                i++
                if (cmd == "Z" || cmd == "z") continue
            }
            if (cmd.isEmpty()) {
                i++
                continue
            }
            val rel = cmd == cmd.lowercase()
            val ox = if (rel) x else 0.0
            val oy = if (rel) y else 0.0
            val kind = cmd.uppercase()

            when (kind) {
                "M", "L" -> {
                    x = ox + next()
                    y = oy + next()
                    out.add(Point(x, y))
                    if (kind == "M") cmd = if (rel) "l" else "L"
                    ctrl = null
                }
                "H" -> {
                    x = ox + next()
                    out.add(Point(x, y))
                    ctrl = null
                }
                "V" -> {
                    y = oy + next()
                    out.add(Point(x, y))
                    ctrl = null
                }
                "C", "S" -> {
                    val c1 = if (kind == "C") {
                        Point(ox + next(), oy + next())
                    } else {
                        ctrl?.let { Point(2 * x - it.x, 2 * y - it.y) } ?: Point(x, y)
                    }
                    val c2 = Point(ox + next(), oy + next())
                    val end = Point(ox + next(), oy + next())
                    out.addAll(cubic(Point(x, y), c1, c2, end))
                    ctrl = c2
                    x = end.x
                    y = end.y
                }
                "Q" -> {
                    val c1 = Point(ox + next(), oy + next())
                    val end = Point(ox + next(), oy + next())
                    // Degree-elevate the quadratic to a cubic so one routine flattens both.
                    val start = Point(x, y)
                    val c1a = Point(start.x + 2.0 / 3 * (c1.x - start.x), start.y + 2.0 / 3 * (c1.y - start.y))
                    val c2a = Point(end.x + 2.0 / 3 * (c1.x - end.x), end.y + 2.0 / 3 * (c1.y - end.y))
                    out.addAll(cubic(start, c1a, c2a, end))
                    ctrl = null
                    x = end.x
                    y = end.y
                }
                else -> {
                    // Unsupported command (KanjiVG uses none): skip its numbers so parsing stays aligned.
                    i++
                    ctrl = null
                }
            }
        }
        return out
    }

    /** The points of a cubic Bézier after its start point, ending at [p3]. */
    private fun cubic(p0: Point, p1: Point, p2: Point, p3: Point): List<Point> =
        (1..CURVE_STEPS).map { s ->
            val t = s.toDouble() / CURVE_STEPS
            val u = 1 - t
            Point(
                u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
                u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
            )
        }

    /** [n] points spaced evenly along the polyline, by arc length, as x, y pairs. */
    private fun resample(points: List<Point>, n: Int): DoubleArray {
        val out = DoubleArray(2 * n)
        val first = points.firstOrNull() ?: return out
        val cumulative = DoubleArray(points.size)
        for (i in 1 until points.size) {
            val p = points[i - 1]
            val q = points[i]
            cumulative[i] = cumulative[i - 1] + hypot(p.x - q.x, p.y - q.y)
        }
        val total = cumulative.last()
        if (points.size == 1 || total == 0.0) {
            for (k in 0 until n) {
                out[2 * k] = first.x
                out[2 * k + 1] = first.y
            }
            return out
        }
        var j = 0
        for (k in 0 until n) {
            val target = total * k / (n - 1)
            while (j < points.size - 2 && cumulative[j + 1] < target) j++
            val start = points[j]
            val end = points[j + 1]
            val span = cumulative[j + 1] - cumulative[j]
            val f = if (span == 0.0) 0.0 else (target - cumulative[j]) / span
            out[2 * k] = start.x + (end.x - start.x) * f
            out[2 * k + 1] = start.y + (end.y - start.y) * f
        }
        return out
    }
}
