import { useEffect, useRef } from "react";

/**
 * A small "renders: n" counter. Put it inside any component and it shows how many times that component rendered
 * (it re-renders exactly when its parent does). It is how this example PROVES which components a context update reaches.
 *
 * Counting is done in an effect (once per real update), because in development Strict Mode runs the render phase twice.
 * Reading a ref while rendering is fine for a demo like this, not for real code.
 */
export function RenderBadge() {
  const commits = useRef(0);
  const lastTick = useRef<object | null>(null);
  const tick = {}; // a new object for every render; the effect below sees the one of ITS render
  useEffect(() => {
    if (lastTick.current !== tick) {
      lastTick.current = tick; // Strict Mode runs the effect twice for one render: counted once
      commits.current += 1;
    }
  });
  return <span className="ml-2 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-900">renders: {commits.current + 1}</span>;
}
