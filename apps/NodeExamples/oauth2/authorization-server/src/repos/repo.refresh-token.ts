// SQL for the oauth2.refresh_token table (see db/005-refresh-token.sql). Only the hash of a token is stored.
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

export interface NewRefreshToken {
  token: string; // the token itself: only its hash is stored
  familyId: string; // the authorization code it came from
  clientId: string;
  userId: string;
  scope: string;
  expiresAt: Date;
}

export async function create(refreshToken: NewRefreshToken, now = new Date()): Promise<void> {
  // forget the expired ones
  await pool.query("DELETE FROM oauth2.refresh_token WHERE expires_at <= $1", [now]);

  await pool.query(
    `INSERT INTO oauth2.refresh_token (token_hash, family_id, client_id, user_id, scope, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [sha256Hex(refreshToken.token), refreshToken.familyId, refreshToken.clientId, refreshToken.userId, refreshToken.scope, refreshToken.expiresAt],
  );
}

// Cancels every refresh token that came from this authorization code. Returns how many it cancelled.
export async function revokeFamily(familyId: string, now = new Date()): Promise<number> {
  const result = await pool.query(
    "UPDATE oauth2.refresh_token SET revoked_at = $2 WHERE family_id = $1 AND revoked_at IS NULL",
    [familyId, now],
  );
  return result.rowCount ?? 0;
}
