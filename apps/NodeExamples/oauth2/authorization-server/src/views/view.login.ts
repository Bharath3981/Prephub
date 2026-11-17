// The login page: the part the user sees at the authorization server, like Google's own sign-in screen.
// The app never sees the password typed here.
import { escapeHtml } from "../utils/util.html.js";

export const loginPage = (clientName: string, requestId: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sign in</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #f3f4f6; color: #1f2937; }
      main { width: 100%; max-width: 380px; padding: 1.5rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; }
      h1 { margin: 0 0 0.25rem; font-size: 1.25rem; }
      .muted { margin: 0 0 1rem; color: #6b7280; font-size: 0.9rem; }
      label { display: flex; flex-direction: column; gap: 0.25rem; margin-bottom: 0.75rem; font-size: 0.9rem; }
      input { font: inherit; padding: 0.5rem 0.65rem; border: 1px solid #d1d5db; border-radius: 6px; }
      button { width: 100%; font: inherit; padding: 0.55rem 0.9rem; border: none; border-radius: 6px; background: #111827; color: #fff; cursor: pointer; }
    </style>
  </head>
  <body>
    <main>
      <h1>Sign in</h1>
      <p class="muted"><strong>${escapeHtml(clientName)}</strong> wants you to sign in with your PrepHub account.</p>
      <form method="post" action="/login">
        <!-- the browser carries only this id; the details of the request stay on the server -->
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <label>Email <input type="email" name="email" autocomplete="username" required autofocus /></label>
        <label>Password <input type="password" name="password" autocomplete="current-password" required /></label>
        <button type="submit">Sign in</button>
      </form>
    </main>
  </body>
</html>
`;
