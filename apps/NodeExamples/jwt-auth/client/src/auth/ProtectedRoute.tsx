import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Wraps the private routes. Logged in: show the page. Not logged in: go to the login screen,
// and remember where the user wanted to go, so the login can send them back there.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still asking the server who we are: do not decide yet, or a reload on a private page would bounce to /login.
  if (loading) return <p className="muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
