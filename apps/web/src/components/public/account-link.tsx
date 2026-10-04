"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ApiSuccess, AuthUser } from "@/lib/api/types";
import { buttonClass } from "@/components/ui/button";

/**
 * "Log in" or "Admin", decided in the browser. The public pages themselves are cached and
 * identical for everyone; this small client component is the only part that knows who you are.
 * A plain fetch (no token refresh): if the session cookie expired we just show "Log in", and the
 * login page renews the session silently.
 */
export function AccountLink() {
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<AuthUser | null> => {
      const res = await fetch("/api/v1/auth/me");
      if (!res.ok) return null;
      return ((await res.json()) as ApiSuccess<{ user: AuthUser }>).data.user;
    },
    staleTime: 60_000,
    retry: false,
  });

  return user?.permissions.includes("admin.access") ? (
    <Link href="/admin" className={buttonClass("secondary", "sm")}>
      Admin
    </Link>
  ) : (
    <Link href="/login" className={buttonClass("ghost", "sm")}>
      Log in
    </Link>
  );
}
