import { env } from "../config/env.js";

/** A new staff member gets three days to choose a password (a normal reset link is much shorter). */
export const INVITE_TTL_MINUTES = 72 * 60;

/** The page where the invited person chooses a password. The token is the only secret in it. */
export const buildInviteLink = (token: string): string =>
  `${env.WEB_URL}/reset-password?token=${encodeURIComponent(token)}`;
