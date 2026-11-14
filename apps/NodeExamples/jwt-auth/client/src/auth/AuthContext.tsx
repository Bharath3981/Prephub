import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import * as api from "../api";
import type { User } from "../types";

// The login API returns the user and the id of the new row in the "Session" table. The browser keeps both in localStorage
// so a page reload does not log you out. This is a stepping stone: with JWT login the session lives in an httpOnly cookie instead.
const STORAGE_KEY = "jwt-demo-session";

interface StoredSession {
  user: User;
  sessionId: string;
}

const readStoredSession = (): StoredSession | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
};

interface AuthContextValue {
  user: User | null;
  sessionId: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(readStoredSession);
  const currentSessionId = session?.sessionId ?? null;

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password);
    const next: StoredSession = { user: response.user, sessionId: response.sessionId };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  };

  // Tell the server to end the session, then forget it here (even if the call fails).
  // useCallback keeps the function the same between renders, so a page can safely list it in an effect's dependencies.
  const logout = useCallback(async () => {
    try {
      if (currentSessionId) await api.logout(currentSessionId);
    } finally {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [currentSessionId]);

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, sessionId: currentSessionId, login, logout }}>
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
