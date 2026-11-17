// The registration page: create an account at the authorization server. Like the sign-in page, it belongs to the authorization
// server, so the app never sees the password typed here.
import { escapeHtml } from "../utils/util.html.js";
import type { FieldErrors } from "../services/service.registration.js";

interface RegisterPageOptions {
  errors?: FieldErrors;
  values?: { name: string; email: string }; // put back into the fields (never the passwords)
}

export const registerPage = (clientName: string, requestId: string, options: RegisterPageOptions = {}): string => {
  const errors = options.errors ?? {};
  const values = options.values ?? { name: "", email: "" };
  const field = (message: string | undefined): string => (message ? `<span class="field-error" role="alert">${escapeHtml(message)}</span>` : "");
  const invalid = (message: string | undefined): string => (message ? ' aria-invalid="true"' : "");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Create an account</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #f3f4f6; color: #1f2937; }
      main { width: 100%; max-width: 380px; padding: 1.5rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; }
      h1 { margin: 0 0 0.25rem; font-size: 1.25rem; }
      .muted { margin: 0 0 1rem; color: #6b7280; font-size: 0.9rem; }
      label { display: flex; flex-direction: column; gap: 0.25rem; margin-bottom: 0.75rem; font-size: 0.9rem; }
      input { font: inherit; padding: 0.5rem 0.65rem; border: 1px solid #d1d5db; border-radius: 6px; }
      input[aria-invalid="true"] { border-color: #b91c1c; }
      .hint { color: #6b7280; font-size: 0.8rem; }
      .field-error { color: #b91c1c; font-size: 0.8rem; }
      button { width: 100%; font: inherit; padding: 0.55rem 0.9rem; border: none; border-radius: 6px; background: #111827; color: #fff; cursor: pointer; }
      form.back { margin-top: 0.75rem; }
      button.link { background: none; color: #374151; text-decoration: underline; padding: 0.25rem; font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>Create an account</h1>
      <p class="muted">An account here lets you sign in to <strong>${escapeHtml(clientName)}</strong>. The application never sees your password.</p>
      <form method="post" action="/register">
        <!-- the browser carries only this id; the details of the request stay on the server -->
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <label>Name <input name="name" autocomplete="name" value="${escapeHtml(values.name)}" required autofocus${invalid(errors.name)} />${field(errors.name)}</label>
        <label>Email <input type="email" name="email" autocomplete="username" value="${escapeHtml(values.email)}" required${invalid(errors.email)} />${field(errors.email)}</label>
        <label>Password <input type="password" name="password" autocomplete="new-password" required${invalid(errors.password)} />${errors.password ? field(errors.password) : '<span class="hint">At least 8 characters.</span>'}</label>
        <label>Confirm password <input type="password" name="confirm" autocomplete="new-password" required${invalid(errors.confirm)} />${field(errors.confirm)}</label>
        <button type="submit">Create account</button>
      </form>
      <form class="back" method="post" action="/signin">
        <input type="hidden" name="request_id" value="${escapeHtml(requestId)}" />
        <button type="submit" class="link">Back to sign in</button>
      </form>
    </main>
  </body>
</html>
`;
};
