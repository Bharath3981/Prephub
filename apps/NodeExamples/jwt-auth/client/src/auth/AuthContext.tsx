import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import * as api from "../api";
import type { MeResponse, User } from "../types";

// The tokens live in httpOnly cookies: JavaScript cannot see them, and nothing is kept in localStorage.
// So the only way to know who is logged in is to ASK the server (GET /api/auth/me). We ask once, when the page loads.
interface AuthContextValue {
  user: User | null;
  sessionId: string | null;
  loading: boolean; // true while the first question to the server is on its way
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Page load (or reload): is there a valid cookie? A 401 just means "not logged in".
  useEffect(() => {
    let ignore = false;
    api
      .me()
      .then((me) => {
        if (!ignore) setSession(me);
      })
      .catch(() => {
        if (!ignore) setSession(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    await api.login(email, password); // the server answers with the user and sets the cookies
    setSession(await api.me()); // from now on the cookies identify us; me() also tells us the session id
  };

  // Tell the server to end the session, then forget it here. If the server says 401 the session is already gone: same result.
  // useCallback keeps the function the same between renders, so a page can safely list it in an effect's dependencies.
  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // already logged out on the server
    } finally {
      setSession(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user: session?.user ?? null, sessionId: session?.sessionId ?? null, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Components call this to read the logged-in user. It throws if used outside <AuthProvider>, so the value is never null.
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
