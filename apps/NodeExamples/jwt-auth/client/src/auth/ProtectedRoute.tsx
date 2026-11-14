import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Wraps the private routes. Logged in: show the page. Not logged in: go to the login screen,
// and remember where the user wanted to go, so the login can send them back there.
export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
