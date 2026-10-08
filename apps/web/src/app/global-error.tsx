"use client";

import { useEffect } from "react";

/**
 * The last safety net: it catches an error in the ROOT layout (which error.tsx cannot, because an error.tsx wraps
 * what is below its own segment's layout). It replaces the whole document, so it renders its own <html> and <body>,
 * and the app's global CSS and providers are not there: plain inline styles on purpose.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("Root layout error:", error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", display: "grid", minHeight: "100vh", placeItems: "center", textAlign: "center" }}>
        <main style={{ padding: "1.5rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Something went wrong</h1>
          <p style={{ marginTop: "0.75rem", color: "#555" }}>PrepHub could not load. This is usually temporary.</p>
          {error.digest && <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: "#777" }}>Reference: {error.digest}</p>}
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: "1.5rem", padding: "0.6rem 1.2rem", borderRadius: 8, border: "1px solid #888", background: "#fff", cursor: "pointer", fontSize: "1rem" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
