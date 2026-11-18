// Encrypts a short secret so it can be kept in the database: AES-256-GCM, with the key from TOKEN_ENCRYPTION_KEY.
//
// GCM does two jobs: it hides the text, AND it adds an authentication tag. If anybody changes the stored value (or the key is
// wrong), decrypt THROWS instead of returning garbage, so a tampered value is noticed, never used.
//
// The result is one string: iv.ciphertext.tag (each base64url). The iv (12 random bytes) is new for every call: reusing an iv with
// the same key would break GCM, so it is never reused.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "../config/env.js";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

export function encrypt(plain: string, key: Buffer = env.tokenEncryptionKey): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, ciphertext, cipher.getAuthTag()].map((part) => part.toString("base64url")).join(".");
}

// Throws when the value was changed, is not in our format, or was made with another key.
export function decrypt(stored: string, key: Buffer = env.tokenEncryptionKey): string {
  const parts = stored.split(".");
  if (parts.length !== 3) throw new Error("not an encrypted value");
  const [iv, ciphertext, tag] = parts.map((part) => Buffer.from(part, "base64url")) as [Buffer, Buffer, Buffer];
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
