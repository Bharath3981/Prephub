import { AppProviders } from "./AppProviders";
import { Shop } from "./Shop";

/**
 * CONTEXT API, step 1: one context (theme).
 *
 * Files in this folder:
 *   types.ts                 plain types, no React
 *   ThemeContext.tsx         the context: type, createContext, <ThemeProvider>, useTheme()
 *   AppProviders.tsx         the providers composed in one place (one for now)
 *   Shop.tsx                 the layout
 *   components/              ThemeFrame (applies the theme), ThemeToggle and ThemeLabel (read it), Header, Content
 *   components/RenderBadge   the orange "renders: n" counters
 *
 * Next steps: more contexts, one at a time.
 */
export function ContextApi() {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        No component below receives the theme as a prop. Each one that needs it calls <code>useTheme()</code>. The orange badges count renders: click <b>Theme</b> and see which ones move.
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>
          <b>Move:</b> the theme frame, the toggle button and the "Current theme" label. They read the context.
        </li>
        <li>
          <b>Stay at 1:</b> the header and the content. They read nothing, so React reuses them.
        </li>
      </ul>
      <AppProviders>
        <Shop />
      </AppProviders>
    </div>
  );
}
