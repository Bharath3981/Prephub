import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import * as google from "../adapters/adapter.google.js";
import type { GoogleProfile } from "../adapters/adapter.google.js";
import { env } from "../config/env.js";
import { SIGNUP_ROLE } from "../config/permissions.js";
import { GoogleLoginError, NotFoundError } from "../errors/error.app.js";
import * as userRepo from "../repos/repo.user.js";
import type { UserWithRole } from "../repos/repo.user.js";
import { actorOfUser } from "../utils/util.actor.js";
import { logger } from "../utils/util.logger.js";
import { signLoginTransaction, verifyLoginTransaction } from "../utils/util.tokens.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";
import { startSession, type LoginResult } from "./service.auth.js";

const DEFAULT_NEXT = "/admin";

export const isEnabled = google.isConfigured;

const assertEnabled = () => {
  if (!isEnabled()) throw new NotFoundError("Google login is not set up on this server");
};

/** Only pages of our own web app. Anything that resolves to another site becomes /admin (no open redirect). */
const ownPage = (next: string | undefined): string => {
  const site = new URL(env.WEB_URL);
  const target = new URL(next ?? DEFAULT_NEXT, site);
  return target.origin === site.origin ? target.href : new URL(DEFAULT_NEXT, site).href;
};

/**
 * Starts a login: three fresh random values, remembered in a signed cookie of THIS browser.
 * - state: the callback must bring it back, so nobody can push their own login into this browser (CSRF)
 * - nonce: must appear inside the ID token, so an old token cannot be replayed
 * - codeVerifier (PKCE): needed to trade the code, so a stolen code is useless
 */
export const start = (next: string | undefined): { url: string; transaction: string } => {
  assertEnabled();
  const random = () => randomBytes(32).toString("base64url");
  const values = { state: random(), nonce: random(), codeVerifier: random() };
  return {
    url: google.buildAuthorizeUrl(values),
    transaction: signLoginTransaction({ ...values, next: ownPage(next) }),
  };
};

/** A first visit by someone we do not know: create their account with the read-only sign-up role. */
const signUp = async (profile: GoogleProfile, context: RequestContext): Promise<UserWithRole> => {
  const user = await userRepo.createGoogleUser({
    email: profile.email,
    name: (profile.name?.trim() || profile.email.split("@")[0]!).slice(0, 80),
    googleSubject: profile.sub,
    // A random password nobody knows. "Forgot password" lets the person choose one later.
    passwordHash: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
    roleName: SIGNUP_ROLE,
  });
  await auditService.record({
    action: "auth.google_signup",
    actor: actorOfUser(user),
    entityType: "User",
    entityId: user.id,
    after: { email: user.email, role: user.role.name },
    context,
  });
  return user;
};

/**
 * The account for a Google profile, created on the first visit if there is none.
 * A known person is matched by email once, remembering Google's `sub`; after that only `sub` counts.
 */
const findOrCreateAccount = async (profile: GoogleProfile, context: RequestContext): Promise<UserWithRole> => {
  const refuse = (reason: string): never => {
    throw new GoogleLoginError("not_allowed", reason, profile.email);
  };

  const linked = await userRepo.findByGoogleSubject(profile.sub);
  if (linked) return linked.status === "ACTIVE" ? linked : refuse("account_disabled");

  // The email either opens an existing account or becomes a new one, so Google must really own that address: a
  // Gmail address, or a Workspace domain (`hd`). Other addresses were only checked once and may have a new owner.
  if (!profile.emailVerified) return refuse("email_not_verified");
  if (!profile.email.endsWith("@gmail.com") && !profile.hostedDomain) return refuse("email_not_managed_by_google");

  const user = await userRepo.findByEmailWithRole(profile.email);
  if (!user) return signUp(profile, context);
  if (user.status !== "ACTIVE") return refuse("account_disabled");
  if (!(await userRepo.linkGoogleSubject(user.id, profile.sub))) return refuse("linked_to_another_google_account");

  await auditService.record({
    action: "auth.google_linked",
    actor: actorOfUser(user),
    entityType: "User",
    entityId: user.id,
    context,
  });
  return user;
};

/** Handles the return from Google: check the state, trade the code, verify the ID token, open our own session. */
export const complete = async (
  query: { code?: string; state?: string; error?: string },
  transaction: string | undefined,
  context: RequestContext,
): Promise<LoginResult & { redirectTo: string }> => {
  assertEnabled();
  try {
    const saved = transaction ? verifyLoginTransaction(transaction) : null;
    // The state check comes first: until it passes, nothing in the address can be trusted.
    if (!saved) throw new GoogleLoginError("failed", "login_expired_or_not_started");
    if (query.state !== saved.state) throw new GoogleLoginError("failed", "state_mismatch");
    if (query.error === "access_denied") throw new GoogleLoginError("cancelled", "access_denied");
    if (query.error || !query.code) throw new GoogleLoginError("failed", "no_code");

    const idToken = await google.exchangeCode(query.code, saved.codeVerifier);
    const profile = await google.verifyIdToken(idToken, saved.nonce);
    const user = await findOrCreateAccount(profile, context);
    // From here it is an ordinary PrepHub session: our cookies, our permissions, revocable like any other.
    return { ...(await startSession(user, context, "google")), redirectTo: saved.next };
  } catch (err) {
    const known = err instanceof GoogleLoginError ? err : undefined;
    if (!known) logger.error({ err, requestId: context.requestId }, "Google login crashed");
    await auditService.record({
      action: "auth.google_login_failed",
      outcome: "FAILURE",
      after: { reason: known?.reason ?? "unexpected_error", ...(known?.email && { email: known.email }) },
      context,
    });
    throw known ?? new GoogleLoginError("failed", "unexpected_error");
  }
};

/** The login page, with a short code it turns into a message. Details stay in the audit log. */
export const failureUrl = (err: unknown): string => {
  const code = err instanceof GoogleLoginError ? err.publicCode : "failed";
  return new URL(`/login?error=google_${code}`, env.WEB_URL).href;
};
