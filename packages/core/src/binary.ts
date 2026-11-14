/**
 * A compact binary form of the JSON-like data the static site loads (dictionary, search index,
 * details). Strings are stored once in a table (a word or gloss that repeats is stored once), and
 * the table is decoded in one go, which is far faster than parsing the same data as JSON text.
 *
 * Layout: magic "KKB1"; u32 string count; u32 UTF-8 length of the string blob; u32 total length
 * of the strings in UTF-16 units; u32 offset of each string (count + 1 values, UTF-16 units);
 * the string blob (UTF-8); then the values, each starting with a tag byte.
 */
const MAGIC = "KKB1";

const TAG = {
  null: 0,
  true: 1,
  false: 2,
  int: 3,
  float: 4,
  string: 5,
  array: 6,
  object: 7,
} as const;

class Bytes {
  private buf = new Uint8Array(1 << 16);
  length = 0;

  private reserve(extra: number) {
    if (this.length + extra <= this.buf.length) return;
    let size = this.buf.length * 2;
    while (size < this.length + extra) size *= 2;
    const next = new Uint8Array(size);
    next.set(this.buf.subarray(0, this.length));
    this.buf = next;
  }

  byte(b: number) {
    this.reserve(1);
    this.buf[this.length++] = b;
  }

  /** Unsigned varint (7 bits per byte); works up to 2^53. */
  varint(n: number) {
    let v = n;
    while (v >= 0x80) {
      this.byte((v % 0x80) | 0x80);
      v = Math.floor(v / 0x80);
    }
    this.byte(v);
  }

  f64(n: number) {
    this.reserve(8);
    new DataView(this.buf.buffer).setFloat64(this.length, n, true);
    this.length += 8;
  }

  bytes(): Uint8Array {
    return this.buf.subarray(0, this.length);
  }
}

/** Encodes a JSON-like value (null, booleans, numbers, strings, arrays, plain objects). */
export function encodeBinary(value: unknown): ArrayBuffer {
  const strings = new Map<string, number>();
  const table: string[] = [];
  const idOf = (s: string) => {
    let id = strings.get(s);
    if (id === undefined) {
      id = table.length;
      strings.set(s, id);
      table.push(s);
    }
    return id;
  };

  // Pass 1: the body, with strings written as ids.
  const body = new Bytes();
  const write = (v: unknown): void => {
    if (v === null || v === undefined) {
      body.byte(TAG.null);
      return;
    }
    if (v === true) {
      body.byte(TAG.true);
      return;
    }
    if (v === false) {
      body.byte(TAG.false);
      return;
    }
    if (typeof v === "number") {
      if (Number.isInteger(v) && Math.abs(v) < 2 ** 53) {
        body.byte(TAG.int);
        body.varint(v >= 0 ? 2 * v : -2 * v - 1); // zigzag
      } else {
        body.byte(TAG.float);
        body.f64(v);
      }
      return;
    }
    if (typeof v === "string") {
      body.byte(TAG.string);
      body.varint(idOf(v));
      return;
    }
    if (Array.isArray(v)) {
      body.byte(TAG.array);
      body.varint(v.length);
      for (const item of v) write(item);
      return;
    }
    if (typeof v === "object") {
      const keys = Object.keys(v).filter((k) => (v as Record<string, unknown>)[k] !== undefined);
      body.byte(TAG.object);
      body.varint(keys.length);
      for (const k of keys) {
        body.varint(idOf(k));
        write((v as Record<string, unknown>)[k]);
      }
      return;
    }
    throw new Error(`cannot encode ${typeof v}`);
  };
  write(value);

  // Pass 2: the string table, then the body.
  const encoder = new TextEncoder();
  const encoded = table.map((s) => encoder.encode(s));
  const blobLength = encoded.reduce((n, b) => n + b.length, 0);
  const utf16 = table.reduce((n, s) => n + s.length, 0);
  const headerLength = 4 + 12 + 4 * (table.length + 1);
  const out = new Uint8Array(headerLength + blobLength + body.length);
  const view = new DataView(out.buffer);
  for (let i = 0; i < 4; i++) out[i] = MAGIC.charCodeAt(i);
  view.setUint32(4, table.length, true);
  view.setUint32(8, blobLength, true);
  view.setUint32(12, utf16, true);
  let offset = 0;
  for (let i = 0; i <= table.length; i++) {
    view.setUint32(16 + 4 * i, offset, true);
    if (i < table.length) offset += (table[i] ?? "").length;
  }
  let at = headerLength;
  for (const b of encoded) {
    out.set(b, at);
    at += b.length;
  }
  out.set(body.bytes(), at);
  return out.buffer;
}

/** Decodes what encodeBinary wrote. */
export function decodeBinary(buffer: ArrayBuffer): unknown {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  for (let i = 0; i < 4; i++) {
    if (bytes[i] !== MAGIC.charCodeAt(i)) throw new Error("not a kakehashi binary file");
  }
  const count = view.getUint32(4, true);
  const blobLength = view.getUint32(8, true);
  const offsetsAt = 16;
  const blobAt = offsetsAt + 4 * (count + 1);
  // The whole table is decoded at once, then cut at the recorded offsets.
  const text = new TextDecoder().decode(bytes.subarray(blobAt, blobAt + blobLength));
  const table: string[] = new Array(count);
  let previous = 0;
  for (let i = 0; i < count; i++) {
    const end = view.getUint32(offsetsAt + 4 * (i + 1), true);
    table[i] = text.slice(previous, end);
    previous = end;
  }

  let pos = blobAt + blobLength;
  const varint = (): number => {
    let result = 0;
    let scale = 1;
    for (;;) {
      const b = bytes[pos++] ?? 0;
      result += (b & 0x7f) * scale;
      if (b < 0x80) return result;
      scale *= 0x80;
    }
  };
  const read = (): unknown => {
    const tag = bytes[pos++];
    switch (tag) {
      case TAG.null:
        return null;
      case TAG.true:
        return true;
      case TAG.false:
        return false;
      case TAG.int: {
        const z = varint();
        return z % 2 === 0 ? z / 2 : -(z + 1) / 2;
      }
      case TAG.float: {
        const n = view.getFloat64(pos, true);
        pos += 8;
        return n;
      }
      case TAG.string:
        return table[varint()];
      case TAG.array: {
        const n = varint();
        const list = new Array(n);
        for (let i = 0; i < n; i++) list[i] = read();
        return list;
      }
      case TAG.object: {
        const n = varint();
        const obj: Record<string, unknown> = {};
        for (let i = 0; i < n; i++) {
          const key = table[varint()] ?? "";
          obj[key] = read();
        }
        return obj;
      }
      default:
        throw new Error(`corrupt binary data at ${pos}`);
    }
  };
  return read();
}
