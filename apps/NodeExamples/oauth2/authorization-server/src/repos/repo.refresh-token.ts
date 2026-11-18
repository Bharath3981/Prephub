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

// What a refresh token stands for.
export interface RefreshGrant {
  familyId: string; // the authorization code it came from: every rotated token keeps it
  clientId: string; // only this app may use it
  userId: string;
  scope: string;
  expiresAt: Date; // the limit of the whole login: a rotated token never lives longer than this
}

export type ConsumeResult =
  | { kind: "ok"; grant: RefreshGrant }
  | { kind: "unknown" } // never issued, or forgotten
  | { kind: "expired" }
  | { kind: "revoked" } // its family was already cancelled
  // It was already exchanged once and somebody brings it again: either the app or a thief has a copy. The caller
  // cancels the whole family (the token that was handed out in its place too).
  | { kind: "reused"; grant: RefreshGrant };

const GRANT_COLUMNS = `family_id AS "familyId", client_id AS "clientId", user_id AS "userId", scope, expires_at AS "expiresAt"`;

// Uses the token up. The first call gives "ok"; any later call with the same token gives "reused".
export async function consume(token: string, now = new Date()): Promise<ConsumeResult> {
  const hash = sha256Hex(token);

  // ONE statement checks "not used, not revoked, not expired" AND marks it used. When two requests bring the same token
  // at the same moment, the database lets exactly one of them change the row, so two can never both get "ok".
  const claimed = await pool.query<RefreshGrant>(
    `UPDATE oauth2.refresh_token
        SET used_at = $2
      WHERE token_hash = $1 AND used_at IS NULL AND revoked_at IS NULL AND expires_at > $2
      RETURNING ${GRANT_COLUMNS}`,
    [hash, now],
  );
  const grant = claimed.rows[0];
  if (grant) return { kind: "ok", grant };

  // It did not work. Why? Look at the row.
  const existing = await pool.query<RefreshGrant & { usedAt: Date | null; revokedAt: Date | null }>(
    `SELECT ${GRANT_COLUMNS}, used_at AS "usedAt", revoked_at AS "revokedAt"
       FROM oauth2.refresh_token
      WHERE token_hash = $1`,
    [hash],
  );
  const row = existing.rows[0];
  if (!row) return { kind: "unknown" };
  if (row.revokedAt) return { kind: "revoked" };
  if (row.expiresAt <= now) return { kind: "expired" };
  const { usedAt: _usedAt, revokedAt: _revokedAt, ...reusedGrant } = row;
  return { kind: "reused", grant: reusedGrant };
}

// Cancels every refresh token that came from this authorization code. Returns how many it cancelled.
export async function revokeFamily(familyId: string, now = new Date()): Promise<number> {
  const result = await pool.query(
    "UPDATE oauth2.refresh_token SET revoked_at = $2 WHERE family_id = $1 AND revoked_at IS NULL",
    [familyId, now],
  );
  return result.rowCount ?? 0;
}
