import type { ReactNode } from "react";
import { ThemeProvider } from "./ThemeContext";

/**
 * All the providers in one place, so the app root stays readable instead of a pyramid of nested tags.
 * There is only one provider for now. Each new context we add gets one more line here.
 *
 * `children` is the trick that keeps this cheap: when a provider's state changes, only the provider and the components
 * that CALL useContext render again. The children were created by the parent, so React reuses them as they are.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
