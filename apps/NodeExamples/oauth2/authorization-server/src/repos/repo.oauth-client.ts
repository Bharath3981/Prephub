// SQL for the registered apps: the oauth2.oauth_client table (see db/001-oauth-client.sql).
// "Client" here means an OAuth client: an app that is allowed to ask this server for logins. Not a database client.
import { pool } from "./repo.client.js";

export interface OAuthClient {
  clientId: string;
  name: string;
  secretHash: string; // SHA-256 of the client secret, as hex
  redirectUris: string[];
  allowedScopes: string[];
}

// A switched-off app is treated as unknown (null).
export async function findByClientId(clientId: string): Promise<OAuthClient | null> {
  const result = await pool.query<OAuthClient>(
    `SELECT client_id AS "clientId", name, client_secret_hash AS "secretHash",
            redirect_uris AS "redirectUris", allowed_scopes AS "allowedScopes"
       FROM oauth2.oauth_client
      WHERE client_id = $1 AND NOT disabled`,
    [clientId],
  );
  return result.rows[0] ?? null;
}
