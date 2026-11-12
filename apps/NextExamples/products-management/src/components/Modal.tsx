"use client"; // it uses the router, an effect and click handlers, so it must run in the browser

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

// A dialog over the page. Closing it goes BACK in the history: the page below (the products list) is still there,
// because an intercepted navigation never replaced it.
export function Modal({ children }: { children: ReactNode }) {
  const router = useRouter();

  // Escape closes the dialog. The listener is removed when the modal goes away (the cleanup function).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") router.back();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <div
      onClick={() => router.back()} // a click on the dark background closes it
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()} // a click inside the dialog must not close it
        style={{ background: "#fff", color: "#111", padding: 24, borderRadius: 8, minWidth: 320, maxWidth: 480 }}
      >
        <button onClick={() => router.back()} aria-label="Close" style={{ float: "right" }}>
          &#10005;
        </button>
        {children}
      </div>
    </div>
  );
}
