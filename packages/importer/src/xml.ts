import type { SaxesParser } from "saxes";

/** Feeds text chunks to a SAX parser, yielding the items its handlers push to `out`. */
export async function* drive<T>(
  parser: SaxesParser,
  chunks: AsyncIterable<string>,
  out: T[],
): AsyncGenerator<T> {
  for await (const chunk of chunks) {
    parser.write(chunk);
    yield* out.splice(0);
  }
  parser.close();
  yield* out.splice(0);
}
