import { useContext } from "react";
import { ThemeContext, ThemeContextValue, useTheme } from "../ThemeContext";
import { btn } from "../ui";
import { RenderBadge } from "./RenderBadge";

/** Reads the THEME context only. */
export function ThemeToggle() {
  //const { theme, toggleTheme } = useTheme();
  const themeContext = ThemeContext;
  const context: ThemeContextValue | null = useContext(themeContext);
  return (
    <div className="flex items-center">
      <button className={btn} onClick={context?.toggleTheme}>
        Theme: {context?.theme}
      </button>
      <RenderBadge />
    </div>
  );
}
