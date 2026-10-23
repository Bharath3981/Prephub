import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Theme } from "./types";

// ---------------------------------------------------------------------------------------------
// THEME CONTEXT: light or dark.
//
// A context file has four parts, always in this order:
//   1. the TYPE of what is shared
//   2. createContext(...)        the channel (null = "no provider above")
//   3. a <Provider> component    owns the state and puts the value on the channel
//   4. a custom hook             the only way the rest of the app reads it
// The rest of the app never imports ThemeContext itself, only <ThemeProvider> and useTheme().
// ---------------------------------------------------------------------------------------------
// 1. The type.
export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

// 2. The channel.
export const ThemeContext = createContext<ThemeContextValue | null>(null);

// 3. The provider.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  // useCallback: toggleTheme is the same function on every render.
  const toggleTheme = useCallback(() => setTheme((current) => (current === "light" ? "dark" : "light")), []);
  // useMemo: a new object on every render would make EVERY consumer render again, even when the theme did not change.
  const value = {theme, toggleTheme};
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// 4. The hook. It throws a clear error when the provider is missing, instead of failing later on a null.
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
