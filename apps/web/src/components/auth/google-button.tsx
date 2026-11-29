"use client";

import { useQuery } from "@tanstack/react-query";
import { buttonClass } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/icons";
import { apiFetch } from "@/lib/api/client";

/**
 * "Continue with Google", shown only when the API says Google login is set up. A plain <a>, not <Link> or fetch:
 * the whole browser has to travel to the API, on to Google, and back.
 */
export function GoogleButton({ next }: { next: string }) {
  const { data } = useQuery({
    queryKey: ["auth-providers"],
    queryFn: async () => (await apiFetch<{ google: boolean }>("/api/v1/auth/providers")).data,
  });
  if (!data?.google) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <a href={`/api/v1/auth/google?next=${encodeURIComponent(next)}`} className={buttonClass("secondary", "md", "w-full")}>
        Continue with Google
        <GoogleIcon />
      </a>
    </div>
  );
}
