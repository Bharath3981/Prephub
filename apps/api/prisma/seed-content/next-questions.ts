import { md, type CategoryDef, type Difficulty, type EntryDef } from "./types.js";

/** An interview question; `group` is the stage heading in the section's side panel. */
const nq = (
  group: string,
  slug: string,
  title: string,
  summary: string,
  difficulty: Difficulty,
  tags: string[],
  body: string,
  followUps: string[] = [],
  related: string[] = [],
): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: { group, ...(followUps.length && { followUps }) },
});

const G1 = "1. Cache Components (Next.js 16)";
const G2 = "2. Routing and layouts";

/**
 * Next.js interview questions about the cacheComponents option and "use cache" (Next.js 16; in 15.x the
 * option was experimental). Answers use the PrepHub web app as the worked example.
 */
export const nextQuestions: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Next.js interview questions with answers you can say out loud.",
        entries: [
          // ------------------------------------------------------------------ 1. Cache Components
          nq(G1, "cache-components-what-happens-when-true", "What happens when cacheComponents is set to true in next.config?", "The whole app becomes dynamic by default, and you cache on purpose with use cache.", "MEDIUM", ["Caching", "Cache Components", "Configuration"],
`**Short answer:** §cacheComponents: true§ (Next.js 16; experimental in 15.x) flips the caching model from **"cached unless you opt out"** to **"dynamic unless you opt in"**. You opt in with the §"use cache"§ directive, and a page can become a **static shell plus streamed dynamic parts** (Partial Prerendering).

**What changes**
- **Default is dynamic.** An uncached §fetch§ or a database call simply runs on each request. There is no hidden per-route guess any more.
- **Caching is explicit and local.** You cache a function, a component or a page with §"use cache"§, and control it with §cacheLife§ and §cacheTag§.
- **Partial prerendering.** At build time Next.js renders everything it can into a **static shell**. Parts that need request data are left as holes, filled in per request while the shell is already on its way (shell first, then the holes stream in).
- **Old route-level options are rejected.** §export const revalidate§, §dynamic§ and §fetchCache§ cause a build error.
- **New build rules.** Request data (§params§, §searchParams§, §cookies()§, §headers()§, §usePathname()§) must sit inside §<Suspense>§, and §generateStaticParams§ may not return an empty list.

**What I saw in PrepHub (same Next.js version, only the flag changed)**
- Routes that read §searchParams§ or §params§ went from §ƒ§ (dynamic) to §◐§ (partial prerender).
- Time to first byte on those pages dropped from about 6 to 12 ms to about 2 to 3 ms (local, fast API); total time was about the same.
- A missing page returned **HTTP 200 instead of 404**, because the status is sent before the streamed part calls §notFound()§.

**What it does not change:** pages that were already fully static, such as the home page, behave exactly as before.`,
            ["Which route options stop working when it is enabled?", "Is the flag global or per page?", "What is the downside you found for 404 pages?"], ["ref-caching-options"]),

          nq(G1, "cache-components-why-suspense-required", "Why is <Suspense> required when cacheComponents is true?", "It marks where the unfinished, request-time part goes, so the rest can be prerendered.", "MEDIUM", ["Caching", "Cache Components", "Suspense"],
`**Short answer:** while building, Next.js renders each page into a **static shell**. Anything that needs **request-time data** cannot finish at build time. React needs a **place to stop and show a placeholder**, and that place is the nearest §<Suspense>§ boundary with its §fallback§. If there is no boundary above the dynamic part, nothing valid can be sent, so the **build fails**.

**What counts as request-time data**
- §params§ (when the value is not known at build time) and §searchParams§
- §cookies()§ and §headers()§
- an **uncached** §fetch§ or database call
- client hooks that read the URL, such as §usePathname()§ and §useSearchParams()§
- §Date.now()§ and §Math.random()§ (they would freeze the build time or a random number into the shell)

**What it looks like**
§§§
export default function SearchPage(props) {
  return (
    <Suspense fallback={<PageFallback />}>   // goes into the static shell
      <SearchContent {...props} />          // reads searchParams, streams in later
    </Suspense>
  );
}
§§§

**How it works at request time:** the shell (header, footer, fallback) is sent immediately. Next.js then resumes the unfinished subtree with the real request and streams the result into the same response, replacing the fallback.

**The errors I hit in PrepHub, each fixed with one wrapper**
- §/search§: "Next.js encountered uncached or runtime data during prerendering" because §searchParams§ was read outside §<Suspense>§.
- §/admin§: "URL data §usePathname()§ in a Client Component outside of §<Suspense>§".

**Not wrapped?** The message offers three ways out: **stream** (Suspense), **cache** (§"use cache"§ if the data is cacheable), or **block** (§export const instant = false§ to accept a blocking route).`,
            ["Where should the boundary go: around the whole page or around the dynamic part?", "Why does a layout with usePathname need Suspense too?"]),

          nq(G1, "cache-components-instant-export", "What is export const instant, and why would you set it to false?", "A per-segment setting for Next.js 16's dev-time instant-navigation check; false opts a page out.", "HARD", ["Caching", "Cache Components", "Suspense", "Debugging"],
`**Short answer:** §export const instant§ is an optional **route segment config** (Next.js 16, only with §cacheComponents: true§). It controls whether Next.js **validates** that navigating to that page can show something **immediately**. §false§ means "this page is allowed to block, don't warn me about it".

**What "instant" means**
A navigation is instant when, the moment the user clicks, the browser can already show **static, cached or fallback content** (a static shell or a §<Suspense>§ fallback) while the real data streams in. If nothing can be shown until the server finishes, the click feels frozen.

**What the validation does**
- In **development**, by default, Next.js checks **every Page and Default segment**. It renders the segment, both for a full page load and for a client navigation, and reports any code that would **block** the UI (uncached data, request data outside Suspense, and so on).
- It surfaces **warnings in the dev overlay and console only**. The **build and production are not affected**.
- Next.js does not prefetch in development, so the check reflects what would happen in §next start§, where prefetching is on.

**The values**
| Value | Meaning |
|---|---|
| §true§ | Validate this segment at whatever level is configured globally |
| §false§ | Opt this segment **out** of validation |
| §{ level: "warning" }§ | Validate explicitly at the warning level (dev only; the only level at the moment) |

It works only in **Server Component** files (§page.tsx§ or §layout.tsx§). Using it in a Client Component throws an error.

**The error I hit in PrepHub**
§§§
Error: Route "/admin": Could not validate that a segment in your UI has instant navigation.
This segment was dropped from rendering.
Dropped segment: src/app/admin/page.tsx
  - [render] Render the dropped segment
  - [ignore] Set \`export const instant = false\` to opt the dropped segment out
§§§
**Why it happened:** the admin shell is a **client-side login guard**. Until the signed-in user is known it shows a spinner and does **not render its children**, so the validator can never reach the page underneath. "Dropped segment" means exactly that: the page was never rendered, so there is nothing to validate.

**The fix I chose:** one line in §next.config.ts§, §experimental: { instantInsights: { validationLevel: "manual-warning" } }§, so only pages that export §instant§ are validated and the admin pages need no export. (I first added §export const instant = false;§ to each of the 12 admin pages, which also works, and later replaced it with the single setting.) These pages are personal, behind a login and never prerendered or put on a CDN, so instant navigation is not a goal for them. Making the validator happy would mean rendering pages **before** the login is confirmed, which is worse for security.

**Things I tested, not assumed**
- **A layout-level setting does not cover its pages.** §instant = false§ on §admin/layout.tsx§ silenced nothing; the errors continued for each page. The check applies to **each page segment**, so the export went into all 12 admin page files.
- **A page's own §<Suspense>§ does not remove the need.** The dynamic admin pages (§entries/[entryId]§, §sections/[sectionId]§, §content/[categoryId]§) already had a Suspense fallback and still failed when I removed the export. Their boundary is **below** the shell, and the shell never renders them.

**Suspense vs §instant§ (they do different jobs)**
| | Purpose |
|---|---|
| §<Suspense>§ | **Required for the build**: it holds request-time data (§params§, §searchParams§) so the rest can be prerendered |
| §instant§ | **Optional, dev-only**: asks Next.js to check that navigating to the page would show something immediately |

**Other ways to control it**
- **Globally:** §experimental.instantInsights.validationLevel§ in §next.config§. §"warning"§ (the default) validates every page; §"manual-warning"§ validates **only segments that export §instant§**. This is the single switch if you do not want per-page exports (PrepHub uses it). The cost: public pages are no longer checked automatically, so add §export const instant = true§ to the ones you want validated. In a test with the setting on and no exports, all 12 admin routes logged no validation errors, while the default config logged 12.
- **Static shell check:** Cache Components also checks that each route produces a **non-empty static shell**. A §false§ in the highest segment of a route's tree opts the route out of that check; §false§ on the root layout would disable it for the whole app, so place it as low as needed.
- **Excluded automatically:** the error routes §/_not-found§ and §/_global-error§.

**Tools for real instant navigation**
- The **Navigation Inspector** in the Next.js DevTools freezes the page at its initial loading state, so you can see the shell and fallbacks.
- §@next/playwright§ provides an §instant()§ helper to **assert in end-to-end tests** that a navigation shows its shell without waiting.

**One-line answer:** §instant§ asks Next.js to verify, in development, that a page can show something immediately on navigation; I set it to §false§ on login-guarded admin pages because the client-side shell intentionally does not render them until the user is known.`,
            ["Why did instant = false on the admin layout not cover the admin pages?", "Why did a page's own Suspense not remove the error?", "What is the difference between instant and Suspense?", "How would you validate only the pages that opt in?", "Does this setting affect production?"], ["ref-caching-options"]),

          nq(G1, "cache-components-generate-static-params-required", "Why must generateStaticParams return at least one result with cacheComponents, and what is it used for?", "It names the dynamic URLs to pre-build, and the build uses one real URL to validate the route.", "MEDIUM", ["Caching", "Cache Components", "Routing", "Static generation"],
`**What it is:** an optional function exported from a page with a dynamic segment such as §[category]§. It returns the list of values the segment can take, for example §[{ category: "javascript" }, { category: "node-js" }]§. Next.js pre-renders those pages at **build time** and stores the HTML.

**What it is for**
- The first visitor gets stored HTML instead of waiting for a render.
- Crawlers get complete content right away (SEO).
- It is **required** for §output: "export"§ (plain static files).

**Why the build wants at least one result with cacheComponents**
With the flag on, a route is checked at build time to prove it has **no unguarded dynamic access**. To check it, the build needs a **real URL with real params** to render. An **empty list** gives it nothing to check, so Next.js reports: *"all generateStaticParams functions must return at least one result"*.

**What I did in PrepHub:** under Next.js 15 it returned §[]§, a trick meaning "pre-build nothing, but make the route cacheable". Under 16 that fails, so it now returns the real topic slugs from the API:
§§§
export async function generateStaticParams() {
  const { data } = await serverFetch("/api/v1/delivery/categories");
  return data.categories.map((c) => ({ category: c.slug }));
}
§§§
The API must be running during §next build§.

**What about slugs not in the list?** Controlled by §dynamicParams§ (default §true§): an unknown slug is rendered on its first request, then cached. Set it to §false§ and unknown slugs return 404.

**Result:** pre-built slugs show as §○§ (fully static) in the route table; the generic route is §◐§, where the fallback shows only for unknown slugs.`,
            ["What does dynamicParams do?", "Why does output export require it?", "Would you list every entry in generateStaticParams?"]),

          nq(G1, "cache-components-use-cache-directive", "What is \"use cache\" and how does it work?", "A directive that turns a function, component or page into a cached unit with its own key and lifetime.", "MEDIUM", ["Caching", "Cache Components"],
`**Short answer:** §"use cache"§ is a directive (like §"use client"§). Put it at the top of a **function**, a **component** or a whole **file or page**, and Next.js caches what it returns. It works only when §cacheComponents§ is enabled.

§§§
async function getTopics() {
  "use cache";
  cacheLife("hours");
  cacheTag("topics");
  return fetchTopics();
}
§§§

**How it works**
- **Cache key** = the function's identity + its **serialized arguments** (and values it captures). Same arguments → same entry.
- **Value** = what it returns, stored in a serialized form, so the result must be serializable. It is kept in memory by default (size set by §cacheMaxMemorySize§), or in your own store through §cacheHandlers§.
- **Lifetime** comes from §cacheLife§, and **purging** from §cacheTag§ with §revalidateTag§.
- **Errors are not cached.** If the function throws, the next call tries again.

**Rules**
- **No request data inside.** §cookies()§ and §headers()§ cannot be read inside a cached function (the key could not represent them). Read them outside and pass what you need as an argument.
- A cached part can be included in the **static shell** at build time.

**PrepHub example:** one function, §cachedPublicGet(url, revalidate, tags)§, is the only place public API data is cached. §serverFetch§ calls it for public data and skips it when it is given cookies, so personal data is never cached.`,
            ["Why can't you read cookies() inside a cached function?", "What is the cache key made of?", "Where is the cached value stored?"], ["ref-caching-options"]),

          nq(G1, "cache-components-cache-life", "What is cacheLife?", "It sets how long a use cache entry stays fresh: stale, revalidate and expire.", "MEDIUM", ["Caching", "Cache Components"],
`**Short answer:** §cacheLife§ is a function called **inside** a §"use cache"§ scope to say **how long** the result may be reused. You can pass a built-in profile name or your own numbers.

**Built-in profiles:** §"seconds"§, §"minutes"§, §"hours"§, §"days"§, §"weeks"§, §"max"§, and §"default"§.

**Three numbers (all in seconds)**
| Value | Meaning |
|---|---|
| §stale§ | How long the **browser** may reuse it without asking the server (sent as §x-nextjs-stale-time§) |
| §revalidate§ | After this, the next request still gets the **old** value immediately, and a **refresh runs in the background** |
| §expire§ | After this with no traffic, the entry is dropped and the next request **recomputes it** |

§§§
cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
§§§
This is like §Cache-Control: s-maxage=60, stale-while-revalidate§ for the server cache. In PrepHub the pages come back with §s-maxage=60, stale-while-revalidate=3540§ and §x-nextjs-stale-time: 30§.

**Custom profiles** can be named in §next.config§ under §cacheLife§ and used as §cacheLife("my-profile")§.

**Rule of thumb:** short §revalidate§ for data that changes often, longer for rarely changing content. Keep §expire§ larger than §revalidate§.`,
            ["What does stale-while-revalidate mean in practice?", "How is stale different from revalidate?", "Where do you define a custom profile?"], ["ref-caching-options"]),

          nq(G1, "cache-components-debugging", "How do you debug cache components?", "Read the build table, the errors and the response headers, and log inside cached functions.", "HARD", ["Caching", "Cache Components", "Debugging"],
`There is no single switch, so I check **four things**, in this order.

**1. The build's route table** (§next build§)
- §○§ fully static, §◐§ partial prerender (static shell plus streamed part), §ƒ§ fully dynamic, §●§ pre-built from §generateStaticParams§.
- If I expect §◐§ but see §ƒ§, something dynamic is reaching the top of the route.

**2. The build errors**
They name the **route**, the **component** and give three fixes: stream (add Suspense), cache (§"use cache"§) or block (§export const instant = false§). For a better stack trace: §next build --debug-prerender§. Running §next dev§ and opening the route shows the same problem in the browser overlay.

**3. Response headers** (production build, §next start§, use §curl -I§)
- §x-nextjs-prerender: 1§: the response used the prerendered shell.
- §x-nextjs-cache: HIT / MISS / STALE§: what the server cache did.
- §x-nextjs-stale-time§: the §stale§ value from §cacheLife§.
- §Cache-Control§: for example §s-maxage=60, stale-while-revalidate=3540§.

**4. Behaviour tests**
- Put a §console.log§ **inside** the cached function. It runs only on a **miss**; if it logs on every request, the key keeps changing (an argument that varies) or the entry is not being stored.
- Compare first-byte time: §curl -s -o /dev/null -w "%{time_starttransfer}" url§. A shell page should answer in a few ms even if the data is slow.
- Search the raw HTML for the fallback (§grep§ for the skeleton text) to confirm the shell was prerendered.
- Change data, save, and check the page updates (§revalidateTag§ working).

**Cautions:** caching in §next dev§ behaves differently from production, so always confirm with §next build§ plus §next start§. There is also an environment flag (§NEXT_PRIVATE_DEBUG_CACHE=1§) that prints extra cache logs, but it is internal, so check it exists in your version.

**A real case:** the missing-page 404 turning into 200 was only visible by checking the **status code** with §curl§, not in the browser.`,
            ["Why can dev mode hide caching problems?", "How would you tell a cache miss from a hit?", "What would you check if the same entry is recomputed every request?"]),

          nq(G1, "cache-components-cachelife-vs-cachetag", "What is the difference between cacheLife and cacheTag?", "cacheLife decides when an entry expires on its own; cacheTag lets you expire it on demand.", "MEDIUM", ["Caching", "Cache Components"],
`**Short answer:** both are called inside §"use cache"§, but they answer different questions.

| | §cacheLife§ | §cacheTag§ |
|---|---|---|
| Question | **How long** is this entry good? | **What is this entry called**, so I can purge it? |
| Trigger | **Time** passes | **You** call §revalidateTag§ (or §updateTag§) |
| Input | §stale§, §revalidate§, §expire§ (seconds) or a profile name | One or more tag strings |
| Typical use | "Refresh at most every minute" | "An admin saved a change, refresh now" |

**They work together**
§§§
async function getTopics() {
  "use cache";
  cacheLife("minutes");   // safety net: refreshes by itself
  cacheTag("content");    // handle: purge it immediately on a save
  return fetchTopics();
}
§§§
After an admin saves, PrepHub's server action calls §revalidateTag("content", { expire: 0 })§. Every entry with that tag is expired at once, and the next visitor gets fresh data instead of waiting up to a minute.

**Notes**
- In Next.js 16 §revalidateTag§ needs a **second argument**. A profile such as §"max"§ serves the old value once while refreshing; §{ expire: 0 }§ expires immediately.
- §updateTag§ is for Server Actions that need the user to see their own change right away.
- One tag can cover many entries (§"content"§ covers every public page), and one entry can have several tags.
- If you use only §cacheLife§, changes appear only after the time passes. If you use only §cacheTag§, entries live until purged or until they expire by the default profile.`,
            ["What does revalidateTag(tag, { expire: 0 }) do differently from the default?", "Can one entry have several tags?", "What is updateTag for?"], ["ref-caching-options"]),
          // ------------------------------------------------------------------ 2. Routing and layouts
          nq(G2, "layout-children-prop-how-passed", "In Next.js, what is the children prop in layout.tsx, and how does it get passed to the layout?", "Next.js builds the layout tree from the folders and passes the next level down as children.", "MEDIUM", ["Routing", "Layouts", "App Router"],
`**Short answer:** §children§ is the **page or nested layout that sits inside** this layout for the current URL. You never pass it yourself: **Next.js builds the route tree from your folders and supplies it automatically**. The layout only decides **where** it is drawn, with §{children}§.

**How it gets there, step by step**
1. A request arrives, say §/admin/users§.
2. Next.js matches the URL to your folders: §app/§ → §admin/§ → §users/§.
3. It collects the special files on that path: §app/layout.tsx§, §admin/layout.tsx§, §admin/users/page.tsx§.
4. It nests them from the inside out, passing each inner piece to the layout around it:

§§§tsx
<RootLayout>              {/* children = everything below */}
  <AdminLayout>           {/* children = the page */}
    <UsersPage />
  </AdminLayout>
</RootLayout>
§§§
You will not find any code that passes §children§ to your layout. You only declare that you accept it:
§§§tsx
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
§§§

**Which way does it point?** §children§ points **down** the tree, to the next level, never up to the parent. A layout is the **child** of the layout above it and the **parent** of what it receives.

| URL | §children§ of §AdminLayout§ |
|---|---|
| §/admin§ | the dashboard page |
| §/admin/users§ | the users page |
| §/admin/content/entries/abc§ | the entry editor page |

One layout file, a different §children§ for each URL.

**What you can do with it**
- Draw it inside your markup: §<main>{children}</main>§.
- Forward it to another component, as PrepHub does: §<AdminShell>{children}</AdminShell>§.
- **Not render it:** the page below never appears. The PrepHub admin shell does this on purpose while it waits to learn who the signed-in user is.

**Why layouts are optional frames**
- Layouts nest. §/questions§ already gets the public header and footer from §(public)/layout.tsx§, so it needs no layout of its own.
- Rename §(public)/layout.tsx§ to §layout1.tsx§ and the pages still render, but the **header and footer disappear**. Next.js only recognises special file names, and the header and footer were placed by the layout, not by the page.
- The **root layout is the only required one**, because it provides §<html>§ and §<body>§.

**Two properties worth knowing**
- **Layouts persist.** Moving between sibling pages does **not** re-render the layout, and its state is kept. This is why the admin shell and sidebar stay mounted when you click between admin pages.
- **Layouts cannot read §searchParams§**, and they do not re-render for page-specific changes. For anything that depends on the current page, use a component that the page renders instead.

**When to add a layout:** where a group of pages shares a frame that the layouts above do not provide. In PrepHub: §(public)§ has a header and footer, §(auth)§ a centered card, and §admin§ a sidebar and login guard. The section side panel is a component rather than a layout, because it needs per-page data.

**One-line answer:** §children§ is the next level down the route tree, the page or a nested layout. Next.js builds the tree from the folder structure and passes it in, and the layout just decides where to render it.`,
            ["Does children refer to the parent or the child, and what does a layout receive for /admin/users?", "What happens if a layout never renders {children}?", "Why do /questions, /search and /tags not need their own layout.tsx?", "Why can't a layout read searchParams, and what do you use instead?", "What changes if you rename layout.tsx to layout1.tsx?"], ["layouts-and-templates", "route-groups-and-private-folders"]),
        ],
      },
    ],
  },
];
