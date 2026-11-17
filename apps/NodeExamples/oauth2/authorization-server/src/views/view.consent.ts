// The consent page: the user has logged in, and now decides what the app may do with their account.
import { escapeHtml } from "../utils/util.html.js";

export const consentPage = (clientName: string, requestId: string, user: { name: string; email: string }, permissions: string[]): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Allow access</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #f3f4f6; color: #1f2937; }
      main { width: 100%; max-width: 380px; padding: 1.5rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; }
      h1 { margin: 0 0 0.25rem; font-size: 1.25rem; }
      .muted { margin: 0 0 1rem; color: #6b7280; font-size: 0.9rem; }
      ul { margin: 0 0 1.25rem; padding-left: 1.25rem; }
      li { margin-bottom: 0.25rem; }
      .remember { display: flex; flex-direction: row; align-items: center; gap: 0.5rem; margin: 0 0 1rem; font-size: 0.9rem; color: #374151; }
      .remember input { padding: 0; }
      .actions { display: flex; gap: 0.5rem; }
      button { flex: 1; font: inherit; padding: 0.55rem 0.9rem; border-radius: 6px; cursor: pointer; border: 1px solid #111827; }
      button.allow { background: #111827; color: #fff; }
      button.deny { background: #fff; color: #111827; }
    </style>
  </head>
  <body>
    <main>
      <h1>Allow access?</h1>
      <p class="muted">Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)})</p>
      <p><strong>${escapeHtml(clientName)}</strong> wants to:</p>
      <ul>
        ${permissions.map((permission) => `<li>${escapeHtml(permission)}</li>`).join("\n        ")}
      </ul>
      <form method="post" action="/consent">
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <!-- ticked by default; only an Allow is ever remembered -->
        <label class="remember"><input type="checkbox" name="remember" checked /> Remember my choice for this application</label>
        <div class="actions">
          <button type="submit" name="decision" value="deny" class="deny">Deny</button>
          <button type="submit" name="decision" value="allow" class="allow">Allow</button>
        </div>
      </form>
    </main>
  </body>
</html>
`;
