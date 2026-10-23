import type { ReactNode } from "react";
import { AuthProvider } from "./AuthContext";
import { ThemeProvider } from "./ThemeContext";

/**
 * All the providers in one place, so the app root stays readable instead of a pyramid of nested tags.
 * Each context gets one line here: theme and auth for now.
 *
 * The ORDER matters only when one provider needs another: a provider can read the contexts ABOVE it. Neither does here,
 * but for example a theme saved per user would have to sit inside AuthProvider.
 *
 * `children` is the trick that keeps this cheap: when a provider's state changes, only the provider and the components
 * that CALL useContext render again. The children were created by the parent, so React reuses them as they are.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
}
