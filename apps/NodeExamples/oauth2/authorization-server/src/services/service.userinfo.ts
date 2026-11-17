// What /userinfo answers. A service knows nothing about HTTP: it takes the token as text and returns what should happen.
import { env } from "../config/env.js";
import type { UserInfoResponse } from "../dtos/dto.userinfo.js";
import * as userRepo from "../repos/repo.user.js";
import { verifyAccessToken } from "./service.token.js";

export type UserInfoResult =
  | { kind: "ok"; claims: UserInfoResponse }
  // the token is missing something, is expired, forged, meant for another resource, or its user is gone
  | { kind: "invalid-token" }
  // the token is fine, but the user did not allow the `openid` scope, which /userinfo needs
  | { kind: "insufficient-scope" };

export async function getUserInfo(token: string): Promise<UserInfoResult> {
  // 1. is it a good access token, meant for /userinfo? (no database needed for this)
  let claims;
  try {
    claims = await verifyAccessToken(token, env.userinfoAudience);
  } catch {
    return { kind: "invalid-token" }; // one answer for every reason: the caller learns nothing about WHY
  }

  // 2. /userinfo belongs to OpenID Connect: the app must have asked for `openid`
  const scopes = claims.scope.split(" ");
  if (!scopes.includes("openid")) return { kind: "insufficient-scope" };

  // 3. is the person still allowed? A JWT stays valid until it expires, even when the person was switched off after the
  //    login, so we look at the table every time.
  const user = await userRepo.findById(claims.userId);
  if (!user || user.disabled) return { kind: "invalid-token" };

  // 4. only what the user allowed
  const response: UserInfoResponse = { sub: user.id };
  if (scopes.includes("profile")) response.name = user.name;
  if (scopes.includes("email")) response.email = user.email;
  return { kind: "ok", claims: response };
}
