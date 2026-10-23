import { useTheme } from "../ThemeContext";
import { RenderBadge } from "./RenderBadge";

/**
 * A second consumer, placed deep in the tree (Shop > Header > Toolbar > ThemeLabel). It gets the theme without a single prop
 * passed through the components in between: that is what context is for.
 */
export function ThemeLabel() {
  const { theme } = useTheme();
  return (
    <span className="text-sm">
      Current theme: <b>{theme}</b>
      <RenderBadge />
    </span>
  );
}
