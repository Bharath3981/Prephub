"use client";

import { Button } from "@/components/ui/button";

/** Shown when a public page throws, for example when the API is down. Error boundaries must be client components. */
export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  console.error("Public page error:", error);
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-muted">The content could not be loaded. This is usually temporary.</p>
      {error.digest && <p className="mt-2 text-xs text-muted">Reference: {error.digest}</p>}
      <Button onClick={reset} className="mt-8">
        Try again
      </Button>
    </div>
  );
}
