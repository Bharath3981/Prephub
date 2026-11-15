import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError, register } from "../api";
import { useAuth } from "../auth/AuthContext";

// The rules for the fields live on the server (dtos/dto.register.ts). The page only shows the server's messages
// under the right field, so the rules are written in one place and cannot disagree.
type FormField = "name" | "email" | "password" | "confirm";
type FieldMessages = Partial<Record<FormField, string>>;

const isFormField = (field: string): field is "name" | "email" | "password" =>
  field === "name" || field === "email" || field === "password";

export default function Register() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldMessages, setFieldMessages] = useState<FieldMessages>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Still asking the server who we are: show nothing yet.
  if (loading) return null;

  // Already logged in: there is nothing to register.
  if (user) return <Navigate to="/account" replace />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFieldMessages({});

    // The one check the server cannot make: it never sees the second copy of the password.
    if (password !== confirm) {
      setFieldMessages({ confirm: "Passwords do not match." });
      return;
    }

    setBusy(true);
    try {
      await register(name, email, password);
      // Registered. Go to the login screen, with the email already filled in and a short notice.
      navigate("/login", { state: { registeredEmail: email.trim().toLowerCase() } });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setFieldMessages({ email: e.message }); // "An account with this email already exists."
      } else if (e instanceof ApiError && e.fields.length > 0) {
        const messages: FieldMessages = {};
        const others: string[] = [];
        for (const item of e.fields) {
          if (isFormField(item.field)) messages[item.field] = item.message;
          else others.push(item.message); // a field this form does not have
        }
        setFieldMessages(messages);
        if (others.length > 0) setError(others.join(" "));
      } else {
        setError(e instanceof Error ? e.message : "Registration failed.");
      }
      setBusy(false);
    }
  };

  return (
    <form className="card login" onSubmit={submit}>
      <h1>Register</h1>
      <p className="muted">Creates a real account in the prephub database, with the role VIEWER.</p>

      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required autoFocus aria-invalid={Boolean(fieldMessages.name)} />
        {fieldMessages.name && <span className="field-error">{fieldMessages.name}</span>}
      </label>

      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
          aria-invalid={Boolean(fieldMessages.email)}
        />
        {fieldMessages.email && <span className="field-error">{fieldMessages.email}</span>}
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          aria-invalid={Boolean(fieldMessages.password)}
        />
        {fieldMessages.password && <span className="field-error">{fieldMessages.password}</span>}
      </label>

      <label>
        Confirm password
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
          aria-invalid={Boolean(fieldMessages.confirm)}
        />
        {fieldMessages.confirm && <span className="field-error">{fieldMessages.confirm}</span>}
      </label>

      {error && <p className="error">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>
        {busy ? "Creating account..." : "Create account"}
      </button>

      <p className="switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
