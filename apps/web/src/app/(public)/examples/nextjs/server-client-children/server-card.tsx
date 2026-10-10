import { connection } from "next/server";

/**
 * A Server Component (async, no directive). It runs only on the server, once per request.
 * The token is created here: if this component ever re-ran, the token would change.
 */
export async function ServerCard() {
  await connection(); // request time, so the token is fresh for every visit
  const token = Math.random().toString(36).slice(2, 8);
  return (
    <p className="text-sm">
      Rendered on the <strong>server</strong> (Node {process.version}). Token: <code data-testid="server-token" className="rounded bg-surface px-1.5 py-0.5 font-mono">{token}</code>
    </p>
  );
}
