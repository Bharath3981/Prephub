import type { ReactNode } from "react";
import { useTheme } from "../ThemeContext";
import { RenderBadge } from "./RenderBadge";

/**
 * The only component that APPLIES the theme: it reads the theme context and sets the colours around its children.
 *
 * Why a separate component that takes `children`? If Shop itself read the theme, Shop would render again on every theme
 * change, and a component that renders creates NEW elements for everything inside it, so the whole shop would render again.
 * Here the children are created by Shop (which reads no context and never re-renders), so React reuses them as they are.
 */
export function ThemeFrame({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const colours = theme === "dark" ? "border-slate-600 bg-slate-900 text-slate-100" : "border-slate-300 bg-white text-slate-900";
  return (
    <div className={`space-y-4 rounded-xl border p-4 transition-colors ${colours}`}>
      {children}
      <p className="text-xs opacity-70">
        Theme frame <RenderBadge />
      </p>
    </div>
  );
}
