import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * API tokens are stored encrypted (AES-256-GCM). The key is 32 random bytes, base64 encoded, in
 * the INTEGRATION_KEY environment variable of the web app and of the sync worker. The stored form
 * is `iv:ciphertext:tag`, each part base64.
 */
function keyFrom(base64: string): Buffer {
  const key = Buffer.from(base64, "base64");
  if (key.length !== 32) throw new Error("INTEGRATION_KEY must be 32 random bytes, base64 encoded");
  return key;
}

export function encryptToken(token: string, keyBase64: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFrom(keyBase64), iv);
  const body = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [iv, body, cipher.getAuthTag()].map((b) => b.toString("base64")).join(":");
}

export function decryptToken(stored: string, keyBase64: string): string {
  const [iv, body, tag] = stored.split(":").map((part) => Buffer.from(part, "base64"));
  if (!iv || !body || !tag) throw new Error("malformed encrypted token");
  const decipher = createDecipheriv("aes-256-gcm", keyFrom(keyBase64), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}
