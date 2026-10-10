import { useEffect, useRef } from "react";

/**
 * No "use client" here, and it is IMPORTED by imported-modal.tsx (a Client Component). That makes it part of the
 * client bundle: it runs in the browser every time it appears (and re-renders when its Client parent does). The effect counts those renders.
 */
let renders = 0;
export function ClientCard() {
  const label = useRef<HTMLElement>(null);
  useEffect(() => {
    renders += 1;
    if (label.current) label.current.textContent = String(renders);
  });
  return (
    <p className="text-sm">
      Rendered in the <strong>browser</strong> (client code). Browser renders so far: <code ref={label} data-testid="client-renders" className="rounded bg-surface px-1.5 py-0.5 font-mono">0</code>
    </p>
  );
}
