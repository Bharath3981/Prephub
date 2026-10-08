/**
 * The list of runnable examples. It is the single source for the hub page, the side navigation and the list pages.
 * Each demo is a real route under app/(public)/examples/<technology>/<slug>; this file only describes it.
 *
 * `files` are paths under src/ whose real source is shown on the demo page (read when the site is built, so the code
 * shown is the code that runs). `lesson` is a path on this site.
 */
export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface DemoStep {
  action: string;
  expect: string;
}
export interface ExampleDemo {
  slug: string;
  title: string;
  summary: string;
  concept: string;
  level: Level;
  lesson?: string;
  steps: DemoStep[];
  files: string[];
  notes?: string[];
}
export interface Technology {
  slug: string;
  name: string;
  description: string;
  status: "live" | "soon";
  demos: ExampleDemo[];
}

const LVT = "app/(public)/examples/nextjs/layout-vs-template";
const PR = "app/(public)/examples/nextjs/parallel-routes";
const NT = "app/(public)/examples/nextjs/nested-templates";

export const TECHNOLOGIES: Technology[] = [
  {
    slug: "nextjs",
    name: "Next.js",
    description: "Routing, rendering and navigation, shown with live pages you can click.",
    status: "live",
    demos: [
      {
        slug: "layout-vs-template",
        title: "Layout vs template",
        summary: "The same counter and two tabs, once in a layout and once in a template: see which one keeps its state.",
        concept: "Special files",
        level: "Beginner",
        lesson: "/next-js/concepts/special-files-app-router",
        steps: [
          { action: "Choose Version 1 (layout). On Tab A click the counter 3 times, then open Tab B.", expect: "The count is still 3 and the instance number and created time do not change: the layout is the same copy." },
          { action: "Choose Version 2 (template). On Tab A click the counter 3 times, then open Tab B for the first time.", expect: "The count is 0 with a new instance number and a new created time: the template made a fresh copy." },
          { action: "Still in Version 2, click twice on Tab B, then go back to Tab A.", expect: "Tab A shows 3 again with its ORIGINAL instance number and time. With Cache Components on (as on this site) Next.js keeps up to 3 visited pages hidden and restores them, so a template resets only the first time you visit a tab." },
        ],
        files: [`${LVT}/layout.tsx`, `${LVT}/with-layout/layout.tsx`, `${LVT}/with-template/template.tsx`, `${LVT}/tabs.tsx`, `${LVT}/probe.tsx`],
        notes: [
          "Measured in a production build. In development the behaviour can differ a little.",
          "With Cache Components switched off (the classic behaviour) going back to Tab A would reset the template counter to 0 again.",
        ],
      },
      {
        slug: "parallel-routes",
        title: "Parallel routes",
        summary: "One layout shows three areas at once: the main page and two @slots. See which file each area uses, and what a refresh changes.",
        concept: "Parallel routes",
        level: "Intermediate",
        lesson: "/next-js/interview-questions/route-groups-private-folders-parallel-intercepting-routes",
        steps: [
          { action: "Open the demo and watch the three areas load.", expect: "Main and @team appear at once, @analytics shows its own loading text for about 2.5 s and then appears: each slot loads on its own." },
          { action: "Click \"Settings (Link, soft)\".", expect: "Main and @team switch to their settings/page.tsx. @analytics keeps showing @analytics/page.tsx because Next.js remembers what each slot showed. The URL ends with /settings only: slots are not part of the URL." },
          { action: "Click \"Overview\", then \"Settings (plain <a>, hard load)\".", expect: "A full page load, like a refresh. Now @analytics shows @analytics/default.tsx: it has no page for /settings and Next.js can no longer recover its old state. The rendered-by label turns yellow for default files." },
          { action: "Refresh the browser on /settings.", expect: "The same as step 3: a matching slot renders its page.tsx, an unmatched slot renders default.tsx, and never both. Without default.tsx that slot would give a 404." },
        ],
        files: [`${PR}/layout.tsx`, `${PR}/page.tsx`, `${PR}/settings/page.tsx`, `${PR}/@team/page.tsx`, `${PR}/@team/settings/page.tsx`, `${PR}/@team/default.tsx`, `${PR}/@analytics/page.tsx`, `${PR}/@analytics/default.tsx`, `${PR}/panel.tsx`, `${PR}/nav.tsx`],
        notes: ["Measured in a production build. The two delays are artificial (0.5 s and 2.5 s) so the independent loading is visible."],
      },
      {
        slug: "nested-templates",
        title: "Nested templates",
        summary: "One layout and two templates, one inside the other: which template resets when only a deeper page changes?",
        concept: "Special files",
        level: "Advanced",
        lesson: "/next-js/concepts/special-files-app-router",
        steps: [
          { action: "Click the LAYOUT counter 3 times and the TEMPLATE 1 counter 2 times.", expect: "Each shows its count." },
          { action: "Open page one, then page two.", expect: "LAYOUT keeps its count and its mount time. TEMPLATE 1 starts again at 0, with a new mount time, each time." },
          { action: "Open nested/a. Click TEMPLATE 1 twice and TEMPLATE 2 three times.", expect: "TEMPLATE 2 appears for the first time. The counts are 2 and 3." },
          { action: "Go to nested/b.", expect: "TEMPLATE 2 resets to 0, but TEMPLATE 1 keeps its count (2) and its mount time: only the page below level 2 changed." },
          { action: "Go back to nested/a.", expect: "With Cache Components on (as on this site), TEMPLATE 2 gets its old count (3) back from the page Next.js kept hidden; its mount time changes because effects run again." },
        ],
        files: [`${NT}/layout.tsx`, `${NT}/template.tsx`, `${NT}/nested/template.tsx`, `${NT}/probe.tsx`],
        notes: ["Measured in a production build. In development the behaviour can differ a little."],
      },
    ],
  },
  { slug: "react", name: "React", description: "State, effects and rendering, shown live.", status: "soon", demos: [] },
  { slug: "node", name: "Node.js", description: "The event loop, streams and servers, shown live.", status: "soon", demos: [] },
];

export const findTechnology = (slug: string): Technology | undefined => TECHNOLOGIES.find((t) => t.slug === slug);
export const findDemo = (tech: string, demo: string): ExampleDemo | undefined => findTechnology(tech)?.demos.find((d) => d.slug === demo);
