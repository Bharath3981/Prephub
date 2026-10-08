import { md, type CategoryDef } from "./types.js";

/**
 * Real-time examples: small runnable demos. Each entry says what to build, what to do, and what was measured when it
 * was run (so the numbers here are observations, not promises). The code lives in labs/next-lab and labs/next-classic.
 */
export const nextExamples: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "real-time-examples",
        name: "Real-time Examples",
        kind: "EXAMPLE",
        description: "Small runnable examples. Each one says what to build, what to click, and what we measured when we ran it.",
        entries: [
          {
            slug: "layout-vs-template-example",
            title: "Layout vs template: see what is kept and what is recreated",
            summary: "A counter in a layout and in two templates, and what happens to each one as you navigate.",
            difficulty: "EASY",
            tags: ["Template", "Layout", "Special files", "Navigation"],
            related: ["special-files-app-router", "layouts-and-templates", "lab-link-vs-anchor-and-layouts"],
            meta: {
              group: "Special files",
              readingMinutes: 8,
              scenario: "A layout and two templates each hold a Client Component with state. You click them, move between pages, and watch which ones keep their state.",
              language: "TypeScript (Next.js 16, App Router)",
            },
            body: md(`**Live demos:** start with the simple one, [layout vs template with two tabs](/examples/nextjs/layout-vs-template): the same counter and the same two tabs, once in a layout and once in a template. Then try the [nested templates](/examples/nextjs/nested-templates) demo (advanced), which is the one measured below. Both run inside PrepHub, with numbered steps and the real source code beside them.

**The simple demo in three steps**
1. *Version 1 (layout):* click the counter 3 times on Tab A, open Tab B. The count is still **3**, and the "instance" number and created time do not change: it is the same copy.
2. *Version 2 (template):* click 3 times on Tab A, open Tab B for the first time. The count is **0** with a new instance number and time: a fresh copy.
3. Click twice on Tab B, then go back to Tab A. It shows **3** again with its **original** instance number and time. With Cache Components on, Next.js keeps up to 3 visited pages hidden and restores them, so a template resets only the **first** time you visit a tab. With Cache Components off, going back would reset it to 0.

The notes and the table below describe the longer "nested templates" demo.

A layout and a template **look identical** when they only render §{children}§. The difference appears **when you navigate**, and only if something inside them has state or an effect. This example makes that visible.

**What you build**
§§§text
app/11-layout-vs-template/
├─ layout.tsx          LAYOUT: stays mounted
├─ template.tsx        TEMPLATE, level 1
├─ probe.tsx           a Client Component: a counter + "mounted at"
├─ page.tsx            index
├─ one/page.tsx        page one
├─ two/page.tsx        page two
└─ nested/
   ├─ template.tsx     TEMPLATE, level 2 (one folder deeper)
   ├─ a/page.tsx
   └─ b/page.tsx
§§§

**The probe: state you can see**
§§§tsx
"use client";
import { useEffect, useState } from "react";

export function Probe({ title }: { title: string }) {
  const [count, setCount] = useState(0);            // lost when the component is recreated
  const [mountedAt, setMountedAt] = useState("…");
  useEffect(() => setMountedAt(new Date().toISOString().slice(11, 23)), []);  // runs once per mount
  return (
    <div>
      <b>{title}</b>
      <button onClick={() => setCount((c) => c + 1)}>count: {count}</button>
      <span>mounted at {mountedAt} UTC</span>
    </div>
  );
}
§§§
It is a Client Component on purpose: a Server Component has no state, so it could not show any difference.

**The layout and the templates** (all three just show a probe and then §{children}§)
§§§tsx
// layout.tsx
export default function Layout({ children }: { children: React.ReactNode }) {
  return <><Probe title="LAYOUT" />{children}</>;
}

// template.tsx   (the same code, with title "TEMPLATE, level 1")
export default function Template({ children }: { children: React.ReactNode }) {
  return <><Probe title="TEMPLATE, level 1" />{children}</>;
}

// nested/template.tsx   (title "TEMPLATE, level 2")
§§§
The only difference between §layout.tsx§ and §template.tsx§ is the file name. Each page contains links to the other pages, so you can move around.

**Run it**
§§§bash
cd labs/next-lab && yarn install && yarn build && yarn start      # http://localhost:3010/11-layout-vs-template
cd labs/next-classic && yarn install && yarn build && yarn start  # the same demo with Cache Components OFF (port 3011)
§§§
The code is in §labs/next-lab/src/app/11-layout-vs-template§ and the same folder in §labs/next-classic§.

**What to do**
1. Open the index. Click the **LAYOUT** counter 3 times and the **level 1** counter 2 times.
2. Follow the links in this order: *one*, *two*, *nested/a*.
3. On *nested/a*, click level 1 twice and level 2 three times.
4. Go to *nested/b*, then back to *nested/a*.

**What we measured** (production builds, a real browser; the "mounted at" times are what proved a component was recreated)
| Step | LAYOUT | TEMPLATE 1 | TEMPLATE 2 (Cache Components **on**) | TEMPLATE 2 (Cache Components **off**) |
|---|---|---|---|---|
| Clicked layout ×3, template 1 ×2 | 3 | 2 | not shown | not shown |
| Go to *one* | **3, same mount time** | **0, new mount time** | not shown | not shown |
| On *one*: layout +1, template 1 ×4 | 4 | 4 | not shown | not shown |
| Go to *two* | 4, same | **0, new** | not shown | not shown |
| Go to *nested/a* | 4, same | **0, new** | 0, new (appears) | 0, new (appears) |
| On *nested/a*: template 1 ×2, template 2 ×3 | 4 | 2 | 3 | 3 |
| Go to *nested/b* | 4, same | **2, same mount time** | **0, new** | **0, new** |
| Go **back** to *nested/a* | 4, same | 2, same | **3 (state restored)** | **0 (reset)** |

**What this shows**
1. **The layout is never recreated.** Its count and its mount time never changed in any step.
2. **A template is recreated when the segment below it changes.** Going from the index to *one*, from *one* to *two*, and from *two* to *nested/a* each reset level 1.
3. **A deeper navigation does not recreate a higher template.** From *nested/a* to *nested/b* only the page below level 2 changed, so level 2 was recreated but **level 1 kept its count (2) and its original mount time**. The docs say it the same way: templates "remount when that segment changes" and "navigations within deeper segments do not remount higher-level templates".
4. **Cache Components changes what "back" does.** With it **on**, Next.js keeps up to **3 visited pages hidden in the page** (React §Activity§), so returning to *nested/a* **restored level 2's count (3)**, while its "mounted at" time changed because the effects ran again. With it **off**, the old page is gone and level 2 came back **reset to 0**. So a template resets state for a **new** navigation, but with Cache Components a **revisited** page can get its old state back.

**Why you might see no difference**
- The template only renders §{children}§ and holds no state or effect.
- The counter is not a Client Component (no §"use client"§).
- You navigated within a deeper segment, where the template above does not change. A root §app/template.tsx§ is recreated when the **first** segment changes, not when you move between pages of the same segment.
- Only the search params changed (§?q=a§ to §?q=b§): they never recreate a template.
- The file is not called §template.tsx§ (a §template.txt§ is ignored).

**Things to try next**
- Put an §<input>§ in the template and type in it: it empties on each new navigation, but not in the layout.
- Add a CSS fade-in animation to a wrapper in the template: it replays on every navigation, because the DOM is recreated.
- Put the same Suspense boundary in a layout and in a template and compare when the fallback shows.

**When to choose which**: use a **layout** by default (it keeps state, scroll and open menus, and is cheaper). Use a **template** only when you want a fresh start on every navigation: reset a form, re-run an effect such as a page-view log, or replay an enter animation. PrepHub's section side panel is a layout for this reason.

**Official documentation**
- [template (Next.js)](https://nextjs.org/docs/app/api-reference/file-conventions/template)
- [Layouts and pages (Next.js)](https://nextjs.org/docs/app/getting-started/layouts-and-pages)
- [How Next.js preserves UI state with Activity](https://nextjs.org/docs/app/guides/preserving-ui-state)
- [useRouter and bfcacheId (Next.js)](https://nextjs.org/docs/app/api-reference/functions/use-router)
- [Activity (React)](https://react.dev/reference/react/Activity)`),
          },
        ],
      },
    ],
  },
];
