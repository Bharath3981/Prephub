"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/errors";
import type { AuthUser } from "@/lib/api/types";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  /** True when the signed-in user holds this permission (the API enforces it; this only hides UI). */
  can: (permission: string) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);
export const SESSION_KEY = ["session"] as const;

/** Who is signed in. apiFetch renews an expired access token behind the scenes, so a 401 here means "really signed out". */
export const fetchSession = async (): Promise<AuthUser | null> => {
  try {
    return (await apiFetch<{ user: AuthUser }>("/api/v1/auth/me")).data.user;
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) return null;
    throw err;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data, isLoading } = useQuery({ queryKey: SESSION_KEY, queryFn: fetchSession, staleTime: 5 * 60_000, retry: false });

  const logout = useCallback(async () => {
    try {
      await apiFetch("/api/v1/auth/logout", { method: "POST" });
    } finally {
      queryClient.clear(); // drop everything cached for this user
      router.replace("/login");
    }
  }, [queryClient, router]);

  const value = useMemo<AuthState>(
    () => ({
      user: data ?? null,
      isLoading,
      can: (permission) => data?.permissions.includes(permission) ?? false,
      logout,
    }),
    [data, isLoading, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
