import { RenderBadge } from "./RenderBadge";
import { ThemeLabel } from "./ThemeLabel";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

/** Two levels of components that read no context and take no props, only to show that the theme still reaches the ones below. */
function Toolbar() {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ThemeToggle />
        <ThemeLabel />
      </div>
      <UserMenu />
    </div>
  );
}

/** Reads no context, so it does not render again when the theme changes. */
export function Header() {
  return (
    <header className="space-y-3 border-b border-slate-400/40 pb-4">
      <h3 className="text-lg font-semibold">
        Tiny shop <RenderBadge />
      </h3>
      <Toolbar />
    </header>
  );
}
