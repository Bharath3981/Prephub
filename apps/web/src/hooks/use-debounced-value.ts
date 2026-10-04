"use client";

import { useEffect, useState } from "react";

/**
 * Returns `value`, but only after it has stopped changing for `delay` ms. Typing "closure" quickly
 * changes the input seven times but the debounced value once, so we search once, not seven times.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // cleanup: a newer keystroke cancels the pending update
  }, [value, delay]);
  return debounced;
}
