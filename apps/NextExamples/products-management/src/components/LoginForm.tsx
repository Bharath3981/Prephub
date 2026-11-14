"use client"; // it uses useActionState (the result of the login action) and shows a pending state

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/auth-actions";

const input = { padding: "6px 10px", border: "1px solid #ccc", borderRadius: 6, width: 280 };

// A normal <form> whose action is a Server Action. The browser sends the e-mail and the password to the server over POST,
// the action checks them, and on success the server sets the session cookie and redirects. The password is never kept on the client.
export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, null);

  return (
    <form action={formAction} style={{ display: "grid", gap: 12, maxWidth: 320 }}>
      <input type="hidden" name="next" value={next} />
      <label style={{ display: "grid", gap: 4 }}>
        E-mail
        <input name="email" type="email" autoComplete="username" required defaultValue={state?.email ?? ""} style={input} />
      </label>
      <label style={{ display: "grid", gap: 4 }}>
        Password
        <input name="password" type="password" autoComplete="current-password" required style={input} />
      </label>
      {state?.error && (
        <p role="alert" style={{ color: "#b91c1c", margin: 0 }}>
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} style={{ padding: "8px 12px", width: 120 }}>
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}
