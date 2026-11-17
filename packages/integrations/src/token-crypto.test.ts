import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptToken, encryptToken } from "./token-crypto";

const key = randomBytes(32).toString("base64");

describe("token encryption", () => {
  it("decrypts what it encrypted, and never stores the token in clear", () => {
    const stored = encryptToken("wk-secret-token", key);
    expect(stored).not.toContain("wk-secret-token");
    expect(decryptToken(stored, key)).toBe("wk-secret-token");
  });

  it("refuses data changed after encryption", () => {
    const [iv, body, tag] = encryptToken("wk-secret-token", key).split(":");
    const changed = Buffer.from(body ?? "", "base64");
    changed[0] = (changed[0] ?? 0) ^ 1;
    expect(() => decryptToken([iv, changed.toString("base64"), tag].join(":"), key)).toThrow();
  });

  it("needs a 32-byte key", () => {
    expect(() => encryptToken("x", Buffer.from("short").toString("base64"))).toThrow(
      /32 random bytes/,
    );
  });
});
