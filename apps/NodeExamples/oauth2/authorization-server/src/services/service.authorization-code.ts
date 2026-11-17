// Making an authorization code. A service knows nothing about HTTP.
import * as authorizationCodeRepo from "../repos/repo.authorization-code.js";
import type { PendingRequest } from "../repos/repo.authorization-request.js";

// `request` is a request whose user has logged in and allowed it. The code stands for exactly that.
export function issueCode(request: PendingRequest & { userId: string }): Promise<string> {
  return authorizationCodeRepo.create({
    clientId: request.clientId,
    redirectUri: request.redirectUri,
    userId: request.userId,
    scope: request.scope,
    codeChallenge: request.codeChallenge,
    nonce: request.nonce,
  });
}
