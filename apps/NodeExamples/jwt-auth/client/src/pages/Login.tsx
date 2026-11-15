import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// What the pages before us put into the navigation state:
//   ProtectedRoute: the private page the user tried to open
//   Register:       the email that was just registered
interface LoginLocationState {
  from?: { pathname?: string };
  registeredEmail?: string;
}

export default function Login() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;

  const [email, setEmail] = useState(state?.registeredEmail ?? ""); // filled in after registering
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Where to go after login: the private page the user tried to open, or the account page.
  const goTo = state?.from?.pathname ?? "/account";

  // Still asking the server who we are: show nothing yet.
  if (loading) return null;

  // Already logged in (or just logged in): leave the login screen.
  if (user) return <Navigate to={goTo} replace />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed.");
      setBusy(false);
    }
  };

  return (
    <form className="card login" onSubmit={submit}>
      <h1>Log in</h1>
      {state?.registeredEmail ? (
        <p className="notice">Account created. Log in with your new account.</p>
      ) : (
        <p className="muted">Log in with a PrepHub account: the users in the prephub database.</p>
      )}

      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="username"
          required
          autoFocus={!state?.registeredEmail}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoComplete="current-password"
          required
          autoFocus={Boolean(state?.registeredEmail)}
        />
      </label>

      {error && <p className="error">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>
        {busy ? "Logging in..." : "Log in"}
      </button>

      <p className="switch">
        No account yet? <Link to="/register">Register</Link>
      </p>
    </form>
  );
}
