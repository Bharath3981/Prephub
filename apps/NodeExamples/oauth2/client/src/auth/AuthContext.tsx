import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import * as api from "../api";
import type { SessionUser } from "../types";

// The session cookie is httpOnly: JavaScript cannot see it, and nothing is kept in localStorage. So the only way to know who
// is logged in is to ASK the server (GET /api/auth/me). We ask once, when the page loads.
//
// There is no `login` function here: logging in is a full-page trip to the authorization server and back (see pages/Login.tsx).
// When it comes back, the page loads again and asks /me.
interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean; // true while the first question to the server is on its way
  logout: () => Promise<void>;
  // A page that gets 401 from the server calls this: the session is gone, so forget the person here too.
  sessionEnded: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    api
      .getMe()
      .then(({ user }) => {
        if (!ignore) setUser(user);
      })
      .catch(() => {
        if (!ignore) setUser(null); // 401: nobody is logged in
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Tell the server to end the session, then forget the person here. If the call fails the session may still be open on the
  // server, but it ends by itself; we forget the person here either way.
  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // nothing more to do
    } finally {
      setUser(null);
    }
  }, []);

  const sessionEnded = useCallback(() => setUser(null), []);

  return <AuthContext.Provider value={{ user, loading, logout, sessionEnded }}>{children}</AuthContext.Provider>;
}

// Components call this to read the logged-in person. It throws if used outside <AuthProvider>, so the value is never null.
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
