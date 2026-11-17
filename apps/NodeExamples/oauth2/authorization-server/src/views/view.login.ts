// The login page: the part the user sees at the authorization server, like Google's own sign-in screen.
// The app never sees the password typed here.
import { escapeHtml } from "../utils/util.html.js";

interface LoginPageOptions {
  error?: string; // shown above the form (for example after a wrong password)
  notice?: string; // a good message above the form (for example "Account created")
  email?: string; // put back into the email field, so the user does not have to type it again
}

export const loginPage = (clientName: string, requestId: string, options: LoginPageOptions = {}): string => `<!doctype html>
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
      .notice { margin: 0 0 0.75rem; padding: 0.5rem 0.65rem; border: 1px solid #bbf7d0; border-radius: 6px; background: #f0fdf4; color: #166534; font-size: 0.9rem; }
      .error { margin: 0 0 0.75rem; padding: 0.5rem 0.65rem; border: 1px solid #fecaca; border-radius: 6px; background: #fef2f2; color: #b91c1c; font-size: 0.9rem; }
      form.create { margin-top: 0.75rem; }
      button.link { background: none; color: #374151; text-decoration: underline; padding: 0.25rem; font-size: 0.9rem; }
      button { width: 100%; font: inherit; padding: 0.55rem 0.9rem; border: none; border-radius: 6px; background: #111827; color: #fff; cursor: pointer; }
    </style>
  </head>
  <body>
    <main>
      <h1>Sign in</h1>
      <p class="muted"><strong>${escapeHtml(clientName)}</strong> wants you to sign in with your account here.</p>
      ${options.notice ? `<p class="notice" role="status">${escapeHtml(options.notice)}</p>` : ""}
      ${options.error ? `<p class="error" role="alert">${escapeHtml(options.error)}</p>` : ""}
      <form method="post" action="/login">
        <!-- the browser carries only this id; the details of the request stay on the server -->
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <label>Email <input type="email" name="email" autocomplete="username" value="${escapeHtml(options.email ?? "")}" required ${options.email ? "" : "autofocus"} /></label>
        <label>Password <input type="password" name="password" autocomplete="current-password" required ${options.email ? "autofocus" : ""} /></label>
        <button type="submit">Sign in</button>
      </form>
      <form class="create" method="post" action="/register/start">
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <button type="submit" class="link">No account yet? Create one</button>
      </form>
    </main>
  </body>
</html>
`;
