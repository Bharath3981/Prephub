import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Password hashing with scrypt (built into Node.js, so no extra package).
//
// A password must never be stored as text, and a fast hash like SHA-256 is too easy to guess against. scrypt is deliberately slow
// and memory hungry, and every password gets its own random salt, so two users with the same password get different hashes.
//
// A stored hash looks like:  scrypt$16384$<salt>$<hash>   (the cost is kept in it, so it can be raised later)
// This file uses only Node.js: scripts/set-password.mjs imports it too.

const COST = 16384; // N: how hard the hash is to compute. Higher = slower for an attacker, and for us.
const BLOCK_SIZE = 8;
const PARALLELISM = 1;
const KEY_LENGTH = 64;

function derive(password: string, salt: Buffer, cost: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N: cost, r: BLOCK_SIZE, p: PARALLELISM, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return ["scrypt", COST, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, cost, salt, key] = stored.split("$");
  if (scheme !== "scrypt" || !cost || !salt || !key) return false;

  const expected = Buffer.from(key, "base64");
  const actual = await derive(password, Buffer.from(salt, "base64"), Number(cost));
  return actual.length === expected.length && timingSafeEqual(actual, expected); // timingSafeEqual: the time does not reveal how much matched
}

// A real hash of a random value, made once. When the e-mail does not exist, the login still checks the password against this hash,
// so "no such user" takes as long as "wrong password", and the response time does not tell an attacker which e-mails exist.
let dummyHash: Promise<string> | undefined;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return dummyHash;
}
