"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Shown when a public page throws, for example when the API is down. Error boundaries must be client components.
 * `retry` re-fetches and re-renders the segment (the right choice for a temporary failure); `reset` would only clear the error.
 */
export default function PublicError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("Public page error:", error);
  }, [error]);
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-muted">The content could not be loaded. This is usually temporary.</p>
      {error.digest && <p className="mt-2 text-xs text-muted">Reference: {error.digest}</p>}
      <Button onClick={() => retry()} className="mt-8">
        Try again
      </Button>
    </div>
  );
}
