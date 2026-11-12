/**
 * Visual similarity between kanji, from their KanjiVG stroke paths.
 *
 * Two kanji are compared stroke by stroke, in drawing order: each stroke is sampled at evenly
 * spaced points along its length, and the distance is the mean gap between matching points.
 * Only kanji with the same number of strokes are compared, since the strokes must pair up.
 */

export type Point = [x: number, y: number];

/** Points per stroke; strokes are compared point by point. */
const SAMPLES = 16;
/** Segments used to flatten each Bézier curve. */
const CURVE_STEPS = 8;

export interface GlyphSample {
  literal: string;
  /** Each stroke as SAMPLES points, in drawing order. */
  strokes: Point[][];
}

/**
 * Mean distance, in KanjiVG units (the glyph box is 109×109), above which two kanji are
 * not considered similar.
 */
export const MAX_SIMILAR_DISTANCE = 12;

/** Samples a kanji's stroke paths (SVG `d` strings) for comparison. */
export function sampleGlyph(literal: string, strokePaths: string[]): GlyphSample {
  return { literal, strokes: strokePaths.map((d) => resample(flattenPath(d), SAMPLES)) };
}

/**
 * The kanji in `pool` that look most like `target`, closest first. Kanji with another
 * stroke count are skipped; the target itself is excluded.
 */
export function findSimilarKanji(
  target: GlyphSample,
  pool: GlyphSample[],
  limit = 8,
  maxDistance = MAX_SIMILAR_DISTANCE,
): string[] {
  const n = target.strokes.length;
  if (n === 0) return [];
  const scored: { literal: string; distance: number }[] = [];
  for (const candidate of pool) {
    if (candidate.literal === target.literal || candidate.strokes.length !== n) continue;
    const distance = glyphDistance(target, candidate);
    if (distance <= maxDistance) scored.push({ literal: candidate.literal, distance });
  }
  scored.sort((a, b) => a.distance - b.distance);
  return scored.slice(0, limit).map((s) => s.literal);
}

/** Mean stroke distance between two glyphs with the same number of strokes. */
export function glyphDistance(a: GlyphSample, b: GlyphSample): number {
  let total = 0;
  for (let i = 0; i < a.strokes.length; i++) {
    total += strokeDistance(a.strokes[i] ?? [], b.strokes[i] ?? []);
  }
  return a.strokes.length === 0 ? Number.POSITIVE_INFINITY : total / a.strokes.length;
}

/**
 * Mean gap between matching sample points. The stroke may be drawn in either direction, so
 * the closer of the two pairings counts.
 */
function strokeDistance(a: Point[], b: Point[]): number {
  let forward = 0;
  let backward = 0;
  for (let k = 0; k < SAMPLES; k++) {
    forward += distance(a[k], b[k]);
    backward += distance(a[k], b[SAMPLES - 1 - k]);
  }
  return Math.min(forward, backward) / SAMPLES;
}

function distance(p: Point | undefined, q: Point | undefined): number {
  if (!p || !q) return 0;
  return Math.hypot(p[0] - q[0], p[1] - q[1]);
}

/**
 * Turns an SVG path made of M/L/H/V/C/S/Q commands (absolute or relative) into a polyline,
 * flattening curves. Arcs and other commands are not used by KanjiVG and are ignored.
 */
export function flattenPath(d: string): Point[] {
  const tokens = d.match(/[MmLlHhVvCcSsQqZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  const out: Point[] = [];
  let x = 0;
  let y = 0;
  let cmd = "";
  // Last control point of a cubic curve, for the reflection used by S.
  let ctrl: Point | null = null;
  let i = 0;

  const next = (): number => Number(tokens[i++]);
  const isCommand = (t: string | undefined) => t !== undefined && /[A-Za-z]/.test(t);

  while (i < tokens.length) {
    const token = tokens[i] as string;
    if (isCommand(token)) {
      cmd = token;
      i++;
      if (cmd === "Z" || cmd === "z") continue;
    }
    if (!cmd) {
      i++;
      continue;
    }
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    const kind = cmd.toUpperCase();

    if (kind === "M" || kind === "L") {
      x = ox + next();
      y = oy + next();
      out.push([x, y]);
      if (kind === "M") cmd = rel ? "l" : "L";
      ctrl = null;
    } else if (kind === "H") {
      x = (rel ? x : 0) + next();
      out.push([x, y]);
      ctrl = null;
    } else if (kind === "V") {
      y = (rel ? y : 0) + next();
      out.push([x, y]);
      ctrl = null;
    } else if (kind === "C" || kind === "S") {
      let c1: Point;
      if (kind === "C") {
        c1 = [ox + next(), oy + next()];
      } else {
        c1 = ctrl ? [2 * x - ctrl[0], 2 * y - ctrl[1]] : [x, y];
      }
      const c2: Point = [ox + next(), oy + next()];
      const end: Point = [ox + next(), oy + next()];
      out.push(...cubic([x, y], c1, c2, end));
      ctrl = c2;
      [x, y] = end;
    } else if (kind === "Q") {
      const c1: Point = [ox + next(), oy + next()];
      const end: Point = [ox + next(), oy + next()];
      // Degree-elevate the quadratic to a cubic so one routine flattens both.
      const start: Point = [x, y];
      const c1a: Point = [
        start[0] + (2 / 3) * (c1[0] - start[0]),
        start[1] + (2 / 3) * (c1[1] - start[1]),
      ];
      const c2a: Point = [end[0] + (2 / 3) * (c1[0] - end[0]), end[1] + (2 / 3) * (c1[1] - end[1])];
      out.push(...cubic(start, c1a, c2a, end));
      ctrl = null;
      [x, y] = end;
    } else {
      // Unsupported command: skip its numbers so parsing stays aligned.
      i++;
      ctrl = null;
    }
  }
  return out;
}

/** Points of a cubic Bézier after its start point, ending at `end`. */
function cubic(p0: Point, p1: Point, p2: Point, p3: Point): Point[] {
  const points: Point[] = [];
  for (let s = 1; s <= CURVE_STEPS; s++) {
    const t = s / CURVE_STEPS;
    const u = 1 - t;
    points.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return points;
}

/** `n` points spaced evenly along the polyline (by arc length). */
function resample(points: Point[], n: number): Point[] {
  const first = points[0];
  if (!first) return Array.from({ length: n }, () => [0, 0] as Point);
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push((cumulative[i - 1] ?? 0) + distance(points[i - 1], points[i]));
  }
  const total = cumulative[cumulative.length - 1] ?? 0;
  if (points.length === 1 || total === 0)
    return Array.from({ length: n }, () => [...first] as Point);

  const out: Point[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (total * k) / (n - 1);
    while (j < points.length - 2 && (cumulative[j + 1] ?? 0) < target) j++;
    const start = points[j] as Point;
    const end = points[j + 1] as Point;
    const span = (cumulative[j + 1] ?? 0) - (cumulative[j] ?? 0);
    const f = span === 0 ? 0 : (target - (cumulative[j] ?? 0)) / span;
    out.push([start[0] + (end[0] - start[0]) * f, start[1] + (end[1] - start[1]) * f]);
  }
  return out;
}
