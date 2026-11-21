// Is the login behind this session still good? A service knows nothing about HTTP.
//
// Our own session lasts up to 8 hours, but the authorization server may end the login sooner: the person is switched off, or
// the tokens are revoked. We only find that out by asking. The access token we got at login lives ten minutes; when it has
// ended, the next request asks for a new one with the refresh token. That is the moment the answer can be "no".
import { env } from "../config/env.js";
import * as sessionRepo from "../repos/repo.session.js";
import { refreshTokens } from "./service.oauth-exchange.js";

// When the authorization server could not be asked, ask again after this long (and not on every request: each try can take
// seconds, and requests for the same session wait for each other).
const RETRY_AFTER_MS = 30_000;

export type LoginState = "good" | "ended";

export async function checkLogin(session: sessionRepo.ActiveSession, now = new Date()): Promise<LoginState> {
  // The usual case, with no locking: no tokens kept (an old session), or the access token has not ended yet.
  if (!session.accessExpiresAt || session.accessExpiresAt > now) return "good";

  return sessionRepo.withLock(session.idHash, async (locked, actions) => {
    if (!locked || locked.endedAt) return "ended";
    if (locked.unreadable) {
      await actions.end(); // we cannot use the stored token (the key changed): the person logs in again
      return "ended";
    }
    // We waited for the lock: another request may have refreshed already. Then there is nothing left to do.
    if (!locked.refreshToken || !locked.accessExpiresAt || locked.accessExpiresAt > now) return "good";

    // Only our own authorization server hands out a refresh token that we keep. (A Google login asks for none, so its
    // session has no token and never gets here.)
    const answer = await refreshTokens(env.oauth, locked.refreshToken);
    if (answer.kind === "ok") {
      await actions.save({ refreshToken: answer.refreshToken, accessExpiresAt: answer.accessExpiresAt }); // the old token is used up
      return "good";
    }
    if (answer.kind === "rejected") {
      await actions.end(); // the authorization server says this login is over
      return "ended";
    }
    // "unavailable": we do not know. Never log anybody out because of that; just try again a little later.
    await actions.save({ accessExpiresAt: new Date(now.getTime() + RETRY_AFTER_MS) });
    return "good";
  });
}
