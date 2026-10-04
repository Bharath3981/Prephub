"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Spinner } from "@/components/ui/card";
import { fetchSession } from "@/lib/auth/auth-context";

/**
 * Wraps the login form. First it tries to renew the session silently (fetchSession refreshes an
 * expired access token using the refresh cookie). If that works the visitor is sent straight on, and
 * only a visitor who is really signed out ever sees the form.
 */
export function SessionGate({ next, children }: { next: string; children: ReactNode }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // If the API is slow or down, show the form after 4 s instead of spinning forever.
    const giveUp = setTimeout(() => !cancelled && setChecking(false), 4000);
    fetchSession()
      .then((user) => {
        if (cancelled) return;
        if (user) router.replace(next);
        else setChecking(false);
      })
      .catch(() => !cancelled && setChecking(false));
    return () => {
      clearTimeout(giveUp);
      cancelled = true; // ignore the answer if the visitor already navigated away
    };
  }, [next, router]);

  if (checking) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-sm text-muted">
        <Spinner />
        Checking your session…
      </div>
    );
  }
  return <>{children}</>;
}
