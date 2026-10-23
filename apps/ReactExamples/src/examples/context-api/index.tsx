import { AppProviders } from "./AppProviders";
import { Shop } from "./Shop";

/**
 * CONTEXT API, step 2: two contexts (theme and auth).
 *
 * Files in this folder:
 *   types.ts, data.ts        plain types and data, no React
 *   ThemeContext.tsx         the context: type, createContext, <ThemeProvider>, useTheme()
 *   AuthContext.tsx          who is signed in: type, createContext, <AuthProvider>, useAuth()
 *   AppProviders.tsx         the providers composed in one place
 *   Shop.tsx                 the layout
 *   components/              ThemeFrame, ThemeToggle, ThemeLabel (theme); UserMenu, Profile (auth); Header, Content (neither)
 *   components/RenderBadge   the orange "renders: n" counters
 *
 * Next steps: more contexts, one at a time.
 */
export function ContextApi() {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        No component below receives the theme or the user as a prop. Each one that needs them calls <code>useTheme()</code> or <code>useAuth()</code>. The orange badges count renders: try both experiments and see which ones move.
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>
          Click <b>Theme</b>: only the theme frame, the toggle and the "Current theme" label render again. The user menu and profile do not, because they read a different context.
        </li>
        <li>
          Click <b>Sign in</b>: only the user menu and the profile render again. The theme components do not.
        </li>
        <li>
          The header and the content stay at 1 whatever you do: they read no context.
        </li>
      </ul>
      <AppProviders>
        <Shop />
      </AppProviders>
    </div>
  );
}
