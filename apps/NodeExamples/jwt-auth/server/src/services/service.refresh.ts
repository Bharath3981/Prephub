// Trading a refresh token for a new pair of tokens (rotation).
//
//   every refresh token works ONCE. Using it gives a new access token AND a new refresh token; the old one is marked used.
//   If a USED token ever arrives again, somebody has a copy (the thief or the real user, we cannot tell which),
//   so we end the whole session: both of them have to log in again.
import { env } from "../config/env.js";
import { UnauthorizedError } from "../errors/error.app.js";
import * as refreshTokenRepo from "../repos/repo.refresh-token.js";
import * as sessionRepo from "../repos/repo.session.js";
import { createRefreshToken, hashRefreshToken, signAccessToken } from "./service.token.js";

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

// One message for every failure, so a caller cannot tell the cases apart.
const refused = () => new UnauthorizedError("Session expired. Please log in again.");

export async function refresh(presentedToken: string): Promise<RefreshResult> {
  // 1. which token is this? We only know hashes.
  const stored = await refreshTokenRepo.findByHash(hashRefreshToken(presentedToken));
  if (!stored) throw refused(); // never issued by us

  // 2. a used token coming back = reuse. End the session, so the copy of the token is worthless too.
  if (stored.used) {
    await sessionRepo.revoke(stored.sessionId);
    throw refused();
  }

  // 3. the token itself must be fresh (idle limit), and its session must still be usable
  //    (not revoked, not past the absolute limit, user still ACTIVE)
  if (stored.expired) throw refused();
  const session = await sessionRepo.findActive(stored.sessionId);
  if (!session) throw refused();

  // 4. use it up. Atomic: if two requests bring the same token together, only one gets true. The other one is a reuse.
  if (!(await refreshTokenRepo.markUsed(stored.id))) {
    await sessionRepo.revoke(stored.sessionId);
    throw refused();
  }

  // 5. the next pair
  const refreshToken = createRefreshToken();
  const next = await refreshTokenRepo.create(session.sessionId, hashRefreshToken(refreshToken), env.session.idleDays);
  const accessToken = await signAccessToken({ userId: session.userId, sessionId: session.sessionId });
  await sessionRepo.touch(session.sessionId);

  return { accessToken, refreshToken, refreshExpiresAt: next.expiresAt };
}
