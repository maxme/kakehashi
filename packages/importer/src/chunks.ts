/** Postgres allows at most 65535 bind parameters per statement; our tables have ≤ 13 columns. */
const MAX_ROWS_PER_INSERT = 4000;

export function* chunks<T>(rows: T[]): Generator<T[]> {
  for (let i = 0; i < rows.length; i += MAX_ROWS_PER_INSERT) {
    yield rows.slice(i, i + MAX_ROWS_PER_INSERT);
  }
}
