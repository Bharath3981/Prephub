// Checking a password. A service knows nothing about HTTP.
import bcrypt from "bcryptjs";

const BCRYPT_COST = 12; // the same cost the seed uses

// A real bcrypt hash that matches nothing, made with the SAME cost as real hashes, so that comparing against it takes as
// long as comparing against a real one.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_COST);

// Does this password match the stored hash? Pass null when there is no such person: we then compare against the dummy hash
// anyway (and always answer false), so "no such person" takes as long as "wrong password" and the time taken does not
// reveal which emails are registered.
export async function verifyPassword(plain: string, storedHash: string | null): Promise<boolean> {
  const matches = await bcrypt.compare(plain, storedHash ?? DUMMY_HASH);
  return storedHash !== null && matches;
}
