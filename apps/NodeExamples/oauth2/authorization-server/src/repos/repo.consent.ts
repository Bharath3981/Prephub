// SQL for the oauth2.consent table (see db/006-consent.sql): what each person has already allowed each app to do.
import { pool } from "./repo.client.js";

// "profile openid email openid" -> ["email", "openid", "profile"]: no empty names, no duplicates, always the same order.
export const toScopeList = (scope: string): string[] => [...new Set(scope.split(" ").filter(Boolean))].sort();

// Has this person already allowed this app EVERY scope of `scopes`? (@> means "contains all of")
export async function covers(userId: string, clientId: string, scopes: string[]): Promise<boolean> {
  const result = await pool.query(
    "SELECT 1 FROM oauth2.consent WHERE user_id = $1 AND client_id = $2 AND scopes @> $3::text[]",
    [userId, clientId, scopes],
  );
  return result.rowCount === 1;
}

// The person allowed these scopes: remember them, added to what they allowed before. ONE statement.
export async function remember(userId: string, clientId: string, scopes: string[]): Promise<void> {
  await pool.query(
    `INSERT INTO oauth2.consent (user_id, client_id, scopes)
     VALUES ($1, $2, $3::text[])
     ON CONFLICT (user_id, client_id) DO UPDATE
        SET scopes = ARRAY(SELECT DISTINCT unnest(oauth2.consent.scopes || EXCLUDED.scopes) ORDER BY 1),
            granted_at = now()`,
    [userId, clientId, scopes],
  );
}
