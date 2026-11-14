// Everything about passwords lives here: hashing a new one and checking a login attempt.
// A service knows nothing about HTTP. To use another algorithm later (Argon2), only this file changes.
import bcrypt from "bcryptjs";

// bcrypt cost: each +1 doubles the work. 12 takes a few hundred milliseconds: slow enough to make guessing stolen hashes
// expensive, fast enough for one signup or login.
const BCRYPT_COST = 12;

// Never store a password: store its bcrypt hash (the random salt and the cost are inside the hash string).
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

// A real bcrypt hash that matches nothing, made with the SAME cost as real hashes so that comparing against it takes
// as long as comparing against a real one.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_COST);

// Does this password match the stored hash? Pass null when there is no such user: we then compare against the dummy hash
// anyway (and always answer false), so "no such user" takes as long as "wrong password" and timing does not reveal
// which emails are registered.
export async function verifyPassword(plain: string, storedHash: string | null): Promise<boolean> {
  const matches = await bcrypt.compare(plain, storedHash ?? DUMMY_HASH);
  return storedHash !== null && matches;
}
