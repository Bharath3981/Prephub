import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// The login failed on the way back from the authorization server: the server sent us here with ?error=<one fixed word>.
// We show OUR OWN sentence for each word, and never the text of the address, so nobody can put words into this page.
// A Map, not a plain object: with an object, ?error=constructor or ?error=toString would find the object's built-in members
// (functions!) instead of "not found". A Map only knows the keys we put in.
const ERROR_MESSAGES = new Map<string, string>([
  ["access_denied", "You did not allow the access, so you are not logged in."],
  ["state_mismatch", "This login was not started from this browser, or the page was reused. Please try again."],
  ["invalid_response", "The login answer could not be trusted. Please try again."],
  ["login_failed", "The login could not be completed. It may have expired. Please try again."],
  ["provider_unavailable", "The login service is not answering right now. Please try again in a moment."],
]);
const UNKNOWN_ERROR = "The login did not work. Please try again.";

interface LoginLocationState {
  from?: { pathname?: string; search?: string };
}

export default function Login() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();

  const from = (location.state as LoginLocationState | null)?.from;
  // The page to open after the login: the private page the user tried to open, or the account page.
  const returnTo = from?.pathname ? `${from.pathname}${from.search ?? ""}` : "/account";

  const errorCode = params.get("error");
  const errorMessage = errorCode ? (ERROR_MESSAGES.get(errorCode) ?? UNKNOWN_ERROR) : "";

  // Still asking the server who we are: show nothing yet.
  if (loading) return null;
  // Already logged in: there is nothing to do here.
  if (user) return <Navigate to={returnTo} replace />;

  return (
    <div className="card login">
      <h1>Log in</h1>
      <p className="muted">You will be sent to the authorization server to sign in. This app never sees your password.</p>

      {errorMessage && (
        <p className="error" role="alert">
          {errorMessage}
        </p>
      )}

      {/* A plain link, NOT a fetch call: the whole page has to go to the authorization server and come back. */}
      <a className="primary" href={`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`}>
        Log in with the authorization server
      </a>
    </div>
  );
}
