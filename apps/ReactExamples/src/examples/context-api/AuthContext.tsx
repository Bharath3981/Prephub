import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { User } from "./types";

// ---------------------------------------------------------------------------------------------
// AUTH CONTEXT: who is signed in. The same four parts as ThemeContext:
//   type, createContext, <Provider>, hook. Only the content differs.
// ---------------------------------------------------------------------------------------------

// 1. The type. A union of states, so the user exists only when status is "authenticated". TypeScript then refuses
//    `state.user` until you have checked the status, and there is no "isLoggedIn but user is null" state to handle.
type AuthState = { status: "anonymous" } | { status: "loading" } | { status: "authenticated"; user: User };

interface AuthContextValue {
  state: AuthState;
  login: (user: User) => Promise<void>;
  logout: () => void;
}

// 2. The channel.
const AuthContext = createContext<AuthContextValue | null>(null);

// 3. The provider.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "anonymous" });

  const login = useCallback(async (user: User) => {
    setState({ status: "loading" });
    await new Promise((resolve) => setTimeout(resolve, 600)); // a pretend network call
    setState({ status: "authenticated", user });
  }, []);
  const logout = useCallback(() => setState({ status: "anonymous" }), []);

  const value = useMemo(() => ({ state, login, logout }), [state, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 4. The hook.
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
