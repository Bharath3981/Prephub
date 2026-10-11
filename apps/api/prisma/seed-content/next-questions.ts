import { md, type CategoryDef, type Difficulty, type EntryDef } from "./types.js";

/**
 * An interview question; `group` is the stage heading in the section's side panel.
 * House format for every body: the first paragraph is "**Interview answer:**" (two sentences you can say out loud),
 * then "**Detailed explanation**" with the full version. Keep this for every new question.
 */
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
const G3 = "3. Navigation and rendering";
const G4 = "4. Components, data and security";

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
`**Interview answer:** Setting §cacheComponents: true§ makes the whole app dynamic by default, so nothing is cached unless you opt in with §"use cache"§. Next.js then prerenders a static shell at build time and streams the request-time parts in, and the old route options §revalidate§, §dynamic§, §dynamicParams§ and §fetchCache§ are rejected.

**Detailed explanation**

**In short:** §cacheComponents: true§ (Next.js 16; experimental in 15.x) flips the caching model from **"cached unless you opt out"** to **"dynamic unless you opt in"**. You opt in with the §"use cache"§ directive, and a page can become a **static shell plus streamed dynamic parts** (Partial Prerendering).

**What changes**
- **Default is dynamic.** An uncached §fetch§ or a database call simply runs on each request. There is no hidden per-route guess any more.
- **Caching is explicit and local.** You cache a function, a component or a page with §"use cache"§, and control it with §cacheLife§ and §cacheTag§.
- **Partial prerendering.** At build time Next.js renders everything it can into a **static shell**. Parts that need request data are left as holes, filled in per request while the shell is already on its way (shell first, then the holes stream in).
- **Old route-level options are rejected.** §export const revalidate§, §dynamic§, §dynamicParams§ and §fetchCache§ cause a build error.
- **New build rules.** Request data (§params§, §searchParams§, §cookies()§, §headers()§, §usePathname()§) must sit inside §<Suspense>§, and §generateStaticParams§ may not return an empty list.

**What I saw in PrepHub (same Next.js version, only the flag changed)**
- Routes that read §searchParams§ or §params§ went from §ƒ§ (dynamic) to §◐§ (partial prerender).
- Time to first byte on those pages dropped from about 6 to 12 ms to about 2 to 3 ms (local, fast API); total time was about the same.
- A missing page returned **HTTP 200 instead of 404**, because the status is sent before the streamed part calls §notFound()§.

**What it does not change:** pages that were already fully static, such as the home page, behave exactly as before.`,
            ["Which route options stop working when it is enabled?", "Is the flag global or per page?", "What is the downside you found for 404 pages?"], ["ref-caching-options"]),

          nq(G1, "cache-components-why-suspense-required", "Why is <Suspense> required when cacheComponents is true?", "It marks where the unfinished, request-time part goes, so the rest can be prerendered.", "MEDIUM", ["Caching", "Cache Components", "Suspense"],
`**Interview answer:** Next.js prerenders each page into a static shell at build time, and request-time data (§cookies()§, §headers()§, §params§, §searchParams§, uncached fetches) cannot be known then. A §<Suspense>§ boundary marks where that part goes: its fallback is in the shell and the real content streams in per request; without one the route cannot be prerendered and the build fails.

**Detailed explanation**

**In short:** while building, Next.js renders each page into a **static shell**. Anything that needs **request-time data** cannot finish at build time. React needs a **place to stop and show a placeholder**, and that place is the nearest §<Suspense>§ boundary with its §fallback§. If there is no boundary above the dynamic part, nothing valid can be sent, so the **build fails**.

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
`**Interview answer:** §export const instant§ is a route segment config (Next.js 16, with §cacheComponents§) that controls whether Next.js validates, in development, that navigating to that segment can show something immediately. Setting it to §false§ says blocking is intended, so the check stops warning; it is an opt-out of a warning, not a performance feature.

**Detailed explanation**

**In short:** §export const instant§ is an optional **route segment config** (Next.js 16, only with §cacheComponents: true§). It controls whether Next.js **validates** that navigating to that page can show something **immediately**. §false§ means "this page is allowed to block, don't warn me about it".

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
`**Interview answer:** §generateStaticParams§ returns the values of a dynamic segment (like §[category]§) that Next.js should prerender at build time, so those pages are served as stored HTML. With §cacheComponents§ it must return at least one result because the build needs a real URL to render and check; an empty list gives it nothing to validate and the build fails.

**Detailed explanation**

**What it is:** an optional function exported from a page with a dynamic segment such as §[category]§. It returns the list of values the segment can take, for example §[{ category: "javascript" }, { category: "node-js" }]§. Next.js pre-renders those pages at **build time** and stores the HTML.

**What it is for**
- The first visitor gets stored HTML instead of waiting for a render.
- Crawlers get complete content right away (SEO).
- It is **required** for §output: "export"§ (plain static files).

**Why the build wants at least one result with cacheComponents**
With the flag on, a route is checked at build time to prove it has **no unguarded dynamic access**. To check it, the build needs a **real URL with real params** to render. An **empty list** gives it nothing to check, so Next.js reports: *"all generateStaticParams functions must return at least one result"*.

**In my own words (to remember it):** §generateStaticParams§ runs at build time and returns the list of parameter values for a dynamic route, like every slug. Next.js uses that list to prerender those pages as static HTML and cache them, so the first visitor gets a ready page and crawlers see full content. Pages not in the list are rendered when first requested. With Cache Components it must return at least one result.

**Common slips to avoid:** it returns **parameter values** (§[{ slug: "a" }]§), not route strings; listed pages are **guaranteed** to be prerendered, not just "more likely"; and the word is *cache*, not "cast".

**What I did in PrepHub:** under Next.js 15 it returned §[]§, a trick meaning "pre-build nothing, but make the route cacheable". Under 16 that fails, so it now returns the real topic slugs from the API:
§§§
export async function generateStaticParams() {
  const { data } = await serverFetch("/api/v1/delivery/categories");
  return data.categories.map((c) => ({ category: c.slug }));
}
§§§
The API must be running during §next build§.

**What about slugs not in the list?** They are still served: Next.js renders an unknown slug on its first request and then caches it. Without Cache Components you could return 404 for them with §export const dynamicParams = false§, but **§dynamicParams§ is not available when §cacheComponents§ is on**: exporting it fails the build with *Route segment config "dynamicParams" is not compatible with nextConfig.cacheComponents*. The replacement is to reject the slug yourself with §notFound()§ inside the page when it does not resolve to real data. Because the 404 is raised inside a streamed part, the HTTP status can still be 200 even though the page shows the not-found UI (I measured this in the lab).

**Result:** pre-built slugs show as §○§ (fully static) in the route table; the generic route is §◐§, where the fallback shows only for unknown slugs.`,
            ["Why is dynamicParams not allowed with Cache Components, and what do you use instead?", "Why does output export require it?", "Would you list every entry in generateStaticParams?"]),

          nq(G1, "cache-components-use-cache-directive", "What is \"use cache\" and how does it work?", "A directive that turns a function, component or page into a cached unit with its own key and lifetime.", "MEDIUM", ["Caching", "Cache Components"],
`**Interview answer:** §"use cache"§ is a directive, like §"use client"§, that you put at the top of a function, component or file to make Next.js cache what it returns; it needs §cacheComponents§ enabled. The cache key is the function plus its serialized arguments, and you control freshness with §cacheLife§ and purging with §cacheTag§; request data like §cookies()§ cannot be read inside it.

**Detailed explanation**

**In short:** §"use cache"§ is a directive (like §"use client"§). Put it at the top of a **function**, a **component** or a whole **file or page**, and Next.js caches what it returns. It works only when §cacheComponents§ is enabled.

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
`**Interview answer:** §cacheLife§ is called inside a §"use cache"§ scope to say how long the result may be reused, with a profile name (§"minutes"§, §"hours"§, §"max"§) or three numbers. §stale§ is how long the browser may reuse it, §revalidate§ is when the next request triggers a background refresh while still getting the old value, and §expire§ is when it is dropped and recomputed.

**Detailed explanation**

**In short:** §cacheLife§ is a function called **inside** a §"use cache"§ scope to say **how long** the result may be reused. You can pass a built-in profile name or your own numbers.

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
`**Interview answer:** I check four things in order: the build route table (§○§ §◐§ §ƒ§ §●§), the build errors (they name the route and offer stream, cache or block fixes), the response headers (§x-nextjs-prerender§, §x-nextjs-cache§, §Cache-Control§), and behaviour tests such as a §console.log§ inside the cached function. §next build --debug-prerender§ gives a better stack trace when the build fails.

**Detailed explanation**

There is no single switch, so I check **four things**, in this order.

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
`**Interview answer:** §cacheLife§ decides how long a cache entry stays fresh, so it expires by time; §cacheTag§ gives the entry a name so you can expire it on demand with §revalidateTag§ or §updateTag§. They are used together: a time-based safety net plus an immediate purge when something changes.

**Detailed explanation**

**In short:** both are called inside §"use cache"§, but they answer different questions.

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
          nq(G1, "cache-components-revalidatetag-updatetag-cachetag", "What is the difference between revalidateTag, updateTag and cacheTag?", "cacheTag labels cached data; revalidateTag and updateTag expire it by that label.", "MEDIUM", ["Caching", "Cache Components", "Server Actions"],
`**Interview answer:** §cacheTag§ only labels cached data; §revalidateTag§ and §updateTag§ use that label to expire it. §revalidateTag(tag, profile)§ works in Server Actions and Route Handlers and can serve stale data while refreshing, whereas §updateTag(tag)§ works only in Server Actions and makes the next request wait for fresh data.

**Detailed explanation**

**In short:** they are not three versions of one thing. **§cacheTag§ attaches a label** to cached data. **§revalidateTag§ and §updateTag§ use that label** to expire the entries.

| | §cacheTag§ | §revalidateTag§ | §updateTag§ |
|---|---|---|---|
| Job | **Label** a cached entry | **Mark** labelled entries stale or expired | **Expire** labelled entries immediately |
| Where it is called | Inside a §"use cache"§ function (or §fetch§ with §next.tags§) | **Server Actions and Route Handlers** | **Server Actions only** |
| Arguments | One or more tag strings | §(tag, profile)§: the second argument is required | §(tag)§ only |
| Effect on the next visitor | None, it only labels | Depends on the profile | Waits for **fresh** data, no stale content |

**How they connect**
§§§ts
async function getTopics() {
  "use cache";
  cacheTag("content");               // 1. label the data
  return fetchTopics();
}

// later, in a Server Action:
revalidateTag("content", "max");     // 2. expire everything labelled "content"
// or: updateTag("content");
§§§
Without §cacheTag§ there is nothing to find, so the other two do nothing. Tags are case-sensitive and must not exceed 256 characters; a longer tag is never assigned.

**§revalidateTag(tag, profile)§: what the next request gets**
- **§"max"§ (recommended):** the next visitor still gets the **old** copy immediately while a refresh runs in the background (stale-while-revalidate). Good when a short delay is acceptable, such as blog posts or product lists.
- **§{ expire: 0 }§:** stale content is **never served**; the next request waits for fresh data. Use it when the data must be gone at once and §updateTag§ is not available.
- **A named profile or §{ expire: n }§:** you choose how long stale content may be served.
- **No second argument:** deprecated; behaves like §{ expire: 0 }§.
- The refresh is triggered by a **visit**, not by the call, so pages refresh as people visit them, not all at once.

**§updateTag(tag)§**
- Always expires immediately; the next request waits for fresh data.
- Built for **read-your-own-writes**: a user saves something and the screen must show their change, not the stale version.
- Works **only in Server Actions**. In Route Handlers and Client Components, use §revalidateTag§.

**Which to use**
| Situation | Use |
|---|---|
| A user edits something and the UI must show it right away (Server Action) | §updateTag§ |
| Content where a slight delay is fine | §revalidateTag(tag, "max")§ |
| A webhook or Route Handler must purge the cache | §revalidateTag§ |
| An immediate purge where §updateTag§ is not allowed | §revalidateTag(tag, { expire: 0 })§ |

**In PrepHub:** §cacheTag(...tags)§ is in §cachedPublicGet§ and labels entries §"content"§ or §"settings"§. The admin save calls §revalidateTag("content", { expire: 0 })§ from the Server Action §revalidatePublicSite§. That is a Server Action, so §updateTag§ would also work there; both give the same visible result for this flow.

**One-line answer:** §cacheTag§ labels cached data; §revalidateTag§ expires the labelled data from Server Actions or Route Handlers, usually with stale-while-revalidate (§"max"§); §updateTag§ is the Server-Action-only version that expires immediately, so users see their own change right away.`,
            ["Why can't updateTag be used in a Route Handler?", "What happens if you call revalidateTag without the second argument?", "Why is revalidateTag(tag, \"max\") recommended for most content?", "What does read-your-own-writes mean?", "What happens if nothing is labelled with cacheTag?"], ["ref-caching-options"]),

          // ------------------------------------------------------------------ 2. Routing and layouts
          nq(G2, "layout-children-prop-how-passed", "In Next.js, what is the children prop in layout.tsx, and how does it get passed to the layout?", "Next.js builds the layout tree from the folders and passes the next level down as children.", "MEDIUM", ["Routing", "Layouts", "App Router"],
`**Interview answer:** §children§ is the page or nested layout that sits inside the layout for the current URL, and it points down the tree, never up to the parent. You never pass it yourself: Next.js builds the route tree from the folders and supplies it, and the layout only decides where to draw §{children}§.

**Detailed explanation**

**In short:** §children§ is the **page or nested layout that sits inside** this layout for the current URL. You never pass it yourself: **Next.js builds the route tree from your folders and supplies it automatically**. The layout only decides **where** it is drawn, with §{children}§.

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

**When to add a layout:** where a group of pages shares a frame that the layouts above do not provide. In PrepHub: §(public)§ has a header and footer, §(auth)§ a centered card, and §admin§ a sidebar and login guard. The section side panel is a layout too (§[category]/[section]/layout.tsx§). It used to be part of each page, and every click then replaced the whole page, panel included, by a loading skeleton and rebuilt the panel scrolled to the top (measured: panel gone 27 ms after the click, back at 356 ms with scrollTop 0 instead of 3680). In a layout it stays mounted. A layout cannot read the page's own params, so a small client component highlights the current entry with §useSelectedLayoutSegment()§.

**One-line answer:** §children§ is the next level down the route tree, the page or a nested layout. Next.js builds the tree from the folder structure and passes it in, and the layout just decides where to render it.`,
            ["Does children refer to the parent or the child, and what does a layout receive for /admin/users?", "What happens if a layout never renders {children}?", "Why do /questions, /search and /tags not need their own layout.tsx?", "Why can't a layout read searchParams, and what do you use instead?", "What changes if you rename layout.tsx to layout1.tsx?"], ["layouts-and-templates", "route-groups-and-private-folders"]),
          nq(G2, "app-router-vs-pages-router", "What are the App Router and the Pages Router, and what is the difference?", "Pages Router: file per route, client components, data functions. App Router: folder per route, Server Components by default, nested layouts, streaming.", "EASY", ["App Router", "Routing", "Server Components", "Migration"],
`**Interview answer:** The Pages Router (§pages/§, file per route) treats every component as a Client Component and fetches data with §getServerSideProps§ and §getStaticProps§. The App Router (§app/§, folder per route, the recommended one) uses Server Components by default, nested persistent layouts, streaming and Server Actions, and sends less JavaScript to the browser.

**Detailed explanation**

**In short:** Next.js has two routers. The **Pages Router** (the original, folder §pages/§) treats every file as a route and every component as a Client Component. The **App Router** (Next.js 13+, folder §app/§, the recommended one) treats every **folder** as a route, makes components **Server Components by default**, and adds nested layouts, streaming and Server Actions. PrepHub uses the App Router.

**How each one is set up**
- **Pages Router:** each **file** is a route. §pages/about.tsx§ is §/about§ and §pages/blog/[slug].tsx§ is §/blog/my-post§. Shared wrapping goes in §_app.tsx§ and §_document.tsx§.
- **App Router:** each **folder** is a route segment, and a special file inside it defines what it shows: §app/about/page.tsx§ is §/about§. Other special files sit beside it: §layout.tsx§, §template.tsx§, §loading.tsx§, §error.tsx§, §not-found.tsx§ and §route.ts§.

**The two folder structures** (a small blog with a home page, an about page, a dynamic post, an API endpoint and custom error pages)

**Pages Router: each file is a route**
§§§text
my-app/
├─ pages/
│  ├─ _app.tsx              wraps every page (global layout, providers, global CSS)
│  ├─ _document.tsx         custom <html> and <body> (server only)
│  ├─ index.tsx             /
│  ├─ about.tsx             /about
│  ├─ 404.tsx               custom not-found page
│  ├─ 500.tsx               custom server-error page
│  ├─ blog/
│  │  ├─ index.tsx          /blog
│  │  └─ [slug].tsx         /blog/my-post   (dynamic; data via getStaticProps / getServerSideProps)
│  ├─ shop/
│  │  └─ [...parts].tsx     /shop/a/b/c     (catch-all)
│  └─ api/
│     ├─ hello.ts           /api/hello      (API route)
│     └─ posts/[id].ts      /api/posts/42
├─ components/              your shared components (not routes)
├─ lib/                     helpers, API clients
├─ styles/                  globals.css, modules
├─ public/                  static files, served from /
├─ middleware.ts            runs before requests (renamed proxy.ts in Next.js 16)
├─ next.config.ts
├─ tsconfig.json
└─ package.json
§§§
Every file inside §pages/§ becomes a URL, so shared components must live **outside** §pages/§ (or they would become routes).

**App Router: each folder is a route**
§§§text
my-app/
├─ app/
│  ├─ layout.tsx            root layout: <html> and <body> (required)
│  ├─ page.tsx              /
│  ├─ loading.tsx           fallback while the segment loads
│  ├─ error.tsx             error boundary (Client Component)
│  ├─ not-found.tsx         custom 404
│  ├─ globals.css
│  ├─ about/
│  │  └─ page.tsx           /about
│  ├─ blog/
│  │  ├─ layout.tsx         layout shared by every /blog page
│  │  ├─ page.tsx           /blog
│  │  └─ [slug]/
│  │     └─ page.tsx        /blog/my-post
│  ├─ shop/
│  │  └─ [...parts]/
│  │     └─ page.tsx        /shop/a/b/c
│  ├─ (marketing)/          route group: no URL segment, just organisation
│  │  └─ pricing/page.tsx   /pricing
│  ├─ _components/          private folder: never a route
│  └─ api/
│     └─ hello/
│        └─ route.ts        /api/hello      (Route Handler)
├─ components/              shared components (can live outside app/ too)
├─ lib/
├─ public/
├─ proxy.ts                 request interception (Next.js 16; middleware.ts before)
├─ next.config.ts
├─ tsconfig.json
└─ package.json
§§§
Only §page.tsx§ and §route.ts§ make a folder reachable, so components, helpers and tests can sit beside them (colocation).

**The differences that matter**
| | Pages Router | App Router |
|---|---|---|
| Components | All are Client Components: they render on the server for the first HTML, then **hydrate** in the browser | **Server Components** by default; §"use client"§ only where you need state, effects or browser APIs |
| Data fetching | Special functions: §getServerSideProps§, §getStaticProps§, §getStaticPaths§ | Plain §async§/§await§ inside the component that needs the data |
| Layouts | One §_app.tsx§; per-page layouts are built by hand | Nested §layout.tsx§ files that **persist** while you navigate (state and scroll are kept) |
| Loading and errors | You build them yourself | §loading.tsx§ and §error.tsx§ per segment, or Suspense boundaries |
| Streaming | Not supported | Supported through Suspense |
| API endpoints | §pages/api/*.ts§ | §route.ts§ Route Handlers |
| Mutations | Call an API route yourself | **Server Actions** |
| Caching and rendering | Chosen per page (SSG, ISR, SSR) | Per component or function (§"use cache"§ with Cache Components) and partial prerendering |
| JavaScript sent to the browser | The code of every component on the page | Only the Client Components' code |

**Side by side: showing the signed-in user on every request**
§§§tsx
// Pages Router: page-level data function, props handed down
export async function getServerSideProps({ req }) {
  const user = await getUser(req.cookies.token);
  return { props: { user } };
}
export default function Page({ user }) { return <h1>Hello {user.name}</h1>; }

// App Router: the Server Component fetches for itself
export default async function Page() {
  const user = await getUser((await cookies()).get("token")?.value);
  return <h1>Hello {user.name}</h1>;
}
§§§
In the App Router there is no wrapper function and no prop drilling: the component that needs the data asks for it. (With Cache Components on, reading §cookies()§ makes that part dynamic, so it sits inside a §<Suspense>§ boundary.)

**Why the App Router exists**
- **Less JavaScript in the browser.** A Server Component's code never reaches the user, so pages ship and hydrate less.
- **Data next to the UI that uses it.** No page-level data function that hands props down through many components.
- **Better loading experience.** Layouts persist, and streaming shows part of the page while the rest loads.
- **Server-only code stays on the server.** Database calls and secrets can sit inside the component.

**What stays the same:** file-based routing, dynamic §[param]§ segments, §next/link§, §next/image§, §next/font§, the build tooling and the config file.

**Can you use both?** Yes. They can live in the same project, so migration can be gradual, route by route. If the same URL exists in both, the build reports a conflict. Some things are different when migrating: §next/router§ becomes §next/navigation§, §getServerSideProps§ is replaced by a Server Component, §_app.tsx§ and §_document.tsx§ become the root §layout.tsx§, and §next/head§ becomes the Metadata API.

**How to migrate gradually, step by step** (from the official migration guide)
The two routers are designed to **coexist**, so you move one route at a time and ship after each step.

| Pages Router | App Router replacement |
|---|---|
| §pages/about.tsx§ | §app/about/page.tsx§ |
| §pages/_app.tsx§ and §pages/_document.tsx§ | One root §app/layout.tsx§ (must contain §<html>§ and §<body>§) |
| §getServerSideProps§ | An §async§ Server Component that fetches (and §cookies()§ / §headers()§ for request data) |
| §getStaticProps§ and §revalidate§ | Fetch or §"use cache"§ in the component, with §cacheLife§ |
| §getStaticPaths§ and §fallback§ | §generateStaticParams§ (and §notFound()§ for unknown values with Cache Components) |
| §pages/api/*§ | §route.ts§ Route Handlers (API routes keep working in §pages/api§ meanwhile) |
| §pages/404.tsx§, §_error.tsx§ | §not-found.tsx§, §error.tsx§ and §global-error.tsx§ |
| §next/head§ | The Metadata API (§metadata§ / §generateMetadata§) |
| §next/router§ (§useRouter§) | §next/navigation§: §useRouter§, §usePathname§, §useSearchParams§, §useParams§ |
| §getLayout§ page pattern | Nested §layout.tsx§ files |

1. **Upgrade first, without using the App Router.** Update Next.js and React, Node and ESLint; adopt features that work in both routers (§next/image§, §next/link§, §next/script§, §next/font§). Run the official codemods.
2. **Create §app/§ and a root layout.** Copy global styles and providers from §_app§ and §_document§, but **keep §_app§ and §_document§** until every page has moved. Styles in §app/layout.tsx§ do not apply to §pages/*§. Context providers must be Client Components.
3. **Move §next/head§ to the Metadata API** for the pages you migrate.
4. **Migrate one page at a time, in two small steps** (the easiest path, because behaviour stays close):
   - Move the page component into a **Client Component** file (§"use client"§) inside §app/§.
   - Import it from a new §page.tsx§ (a Server Component) and **delete the old file in §pages/§**. The same URL cannot exist in both.
5. **Then make it server-first:** move data fetching out of §getServerSideProps§ into the Server Component, pass data as props, and push §"use client"§ down so only interactive parts stay on the client.
6. **Replace routing hooks** with §next/navigation§ (they work only in Client Components; §useRouter§ no longer returns §pathname§ or §query§). To share a component between both routers while you migrate, use §useRouter§ from §next/compat/router§.
7. **Move API routes** to Route Handlers when convenient. They can stay in §pages/api§ for a long time. Where an API route only existed to call an external API from the client, a Server Component can fetch directly now.
8. **Finish:** when no pages remain, delete §pages/§, §_app§ and §_document§; add error and not-found files; review caching.

**Gotchas to mention in an interview**
- **Hard navigation between routers:** moving from an App Router page to a Pages Router page (or back) is a full page load, and §<Link>§ does **not prefetch across routers**.
- **The same URL in both directories is a build error.**
- **Cache semantics differ by version:** the migration guide describes §fetch§ defaults from the older caching model; with Cache Components in Next.js 16 you opt in with §"use cache"§, so re-check freshness for every page you move (and re-test ISR-style pages).
- **Removed router fields:** §asPath§, §isReady§, §route§, §locale§ and i18n config do not exist in the new §useRouter§; i18n becomes your own routing with a layout per locale.
- **Hydration and server/client rules apply for the first time:** browser-only code in render can mismatch, and libraries that need the browser must live in Client Components.
- **Tailwind:** add the §app§ folder to the content paths and import the global CSS in the root layout.
- **Plan for tests:** migrate the least risky, low-traffic page first, compare before and after, and keep each step small enough to roll back.

**When you will still meet the Pages Router:** many existing company codebases are on it, and it is still supported. New projects should start with the App Router.

**Interview tips**
- Do not say the Pages Router is "deprecated". It is supported; the App Router is simply the recommended direction.
- Name the biggest conceptual change: **components are Server Components by default**.
- For "how would you migrate?": move gradually, start with a new route in §app/§, keep shared logic in plain modules, convert data functions to async components, then replace §_app§ with layouts.

**One-line answer:** Pages Router is file-based with client components and per-page data functions; App Router is folder-based with Server Components by default, nested persistent layouts, streaming and Server Actions, and it ships less JavaScript.`,
            ["In the Pages Router, which function fetches data on every request, and what do you use in the App Router instead?", "Why does the App Router send less JavaScript to the browser?", "Where would you put a sidebar that must stay on screen between pages in each router?", "How would you migrate a Pages Router app to the App Router gradually, step by step?", "What happens if the same URL exists in both pages/ and app/?", "Why keep _app and _document during the migration?", "What happens to link prefetching between the two routers?"], ["layout-children-prop-how-passed", "layouts-and-templates"]),
          nq(G2, "route-groups-private-folders-parallel-intercepting-routes", "Route groups (x), private folders _x, parallel routes @slot, intercepting routes: what are they for?", "Four folder conventions: organise without a URL segment, opt out of routing, render several pages in one layout, and show a route as a modal.", "MEDIUM", ["App Router", "Routing"],
`**Interview answer:** Route groups §(x)§ organise routes and layouts without adding a URL segment, and private folders §_x§ opt a folder out of routing. Parallel routes §@slot§ render several pages in one layout independently, and intercepting routes §(.)§ §(..)§ §(...)§ show another route inside the current layout, usually as a modal, with the full page on refresh.

**Detailed explanation**

**In short:** these are four **folder-name conventions** of the App Router. They change what a folder *means*, not what it contains.
- **Route group §(x)§**: organise routes, share a layout or split root layouts, **without** adding anything to the URL.
- **Private folder §_x§**: keep non-route files (components, helpers) in the §app/§ tree, **opted out of routing**.
- **Parallel route §@slot§**: render **several pages in one layout at the same time**, each with its own navigation, loading and error state.
- **Intercepting route §(.)§ §(..)§ §(...)§**: show another route **inside the current layout** (for example a modal) while the URL changes, and the full page on refresh.

**1. Route groups: §(folderName)§**
§§§text
app/
├─ (marketing)/
│  ├─ layout.tsx          marketing header
│  ├─ about/page.tsx      /about
│  └─ pricing/page.tsx    /pricing
└─ (shop)/
   ├─ layout.tsx          shop header + cart
   └─ cart/page.tsx       /cart
§§§
- The name in parentheses is **not in the URL**: §/about§, not §/marketing/about§.
- **Why:** group routes by team or feature, give some routes a layout and others a different one, or define **multiple root layouts**.
- **PrepHub:** §(public)§ has the site header and footer, §(auth)§ a centred card; §admin§ has its own shell.
- **Caveats:** moving between routes with *different root layouts* is a **full page load**; two groups must not resolve to the **same URL** (§(marketing)/about§ and §(shop)/about§ is an error); with several root layouts, the home page must sit inside a group.

**2. Private folders: §_folderName§**
§§§text
app/
├─ _components/        never a route, even if it had a page.tsx
│  └─ card.tsx
└─ blog/page.tsx       /blog
§§§
- A leading underscore **opts the folder and everything below it out of routing**.
- **Why:** colocate helpers with the routes that use them, separate UI logic from routing logic, and avoid clashes with future Next.js file names. (Without it, a folder is only a route when it contains §page.tsx§ or §route.ts§, so plain files are already safe; the underscore makes the intent explicit and also works when a folder *does* contain a page.)
- To really get a literal underscore in a URL, write §%5Ffolder§.

**3. Parallel routes: §@slot§**
§§§text
app/dashboard/
├─ layout.tsx          receives { children, team, analytics }
├─ page.tsx            /dashboard   (the implicit children slot)
├─ @team/
│  ├─ page.tsx
│  └─ default.tsx      fallback on refresh
└─ @analytics/
   ├─ page.tsx
   ├─ loading.tsx      its own loading state
   └─ default.tsx
§§§
§§§tsx
export default function Layout({ children, team, analytics }: { children: ReactNode; team: ReactNode; analytics: ReactNode }) {
  return <>{children}{team}{analytics}</>;
}
§§§
- A slot is **not a URL segment**: §@analytics/views§ is §/views§. Slots are passed to the parent layout as **props**.
- **Why:** dashboards and feeds where each panel loads, fails and navigates **independently**; **conditional rendering** (a different slot per user role); and modals (below).
- **§default.tsx§:** on a *soft* (client-side) navigation Next.js remembers each slot's active page; on a *hard* navigation (refresh) it cannot, so for a slot that does not match the URL it renders §default.tsx§, or **404/an error if there is none**. §children§ is an implicit slot and needs a §default.tsx§ too.

**What exactly happens on a refresh?** Next.js picks **one** file per slot, never two: if the slot has a §page.tsx§ that matches the URL it renders that page, otherwise it renders §default.tsx§. So §default.tsx§ does **not** render first and then get replaced by §page.tsx§; it is a **fallback for an unmatched slot**, not a loading step. (A "loading first, then the page" order comes from §loading.tsx§ or a Suspense fallback, which is a different thing.)
§§§text
app/
├─ page.tsx                 /
├─ @team/
│  ├─ page.tsx
│  ├─ settings/page.tsx     /settings
│  └─ default.tsx
└─ @analytics/
   ├─ page.tsx
   └─ default.tsx           no settings/ folder here
§§§
| Situation | §@team§ | §@analytics§ |
|---|---|---|
| Refresh on §/§ | §@team/page.tsx§ | §@analytics/page.tsx§ |
| Refresh on §/settings§ | §@team/settings/page.tsx§ (matches) | §@analytics/default.tsx§ (no match) |
| Click a link from §/§ to §/settings§ (soft) | §@team/settings/page.tsx§ | keeps its current §@analytics/page.tsx§ |

**Try it live:** the [parallel routes demo](/examples/nextjs/parallel-routes) shows the three areas, which file rendered each one, and the soft and hard navigation difference.

**In my own words (to remember it):** parallel routes are routes like any other, but they are named slots in a layout, folders that start with §@§, and the name is not in the URL. Their main purpose is to show several pages in one layout at the same time, with each slot controlled by the URL independently, with its own §page.tsx§, loading and error state. On a hard refresh, a slot with no page for the URL renders §default.tsx§ (or a 404 if there is none). I use them for dashboards and for modals that have their own URL.

**Common slips to avoid:** a slot is *not* a child route of the page (it is a sibling area of the layout, passed in as a prop); the files are §page.tsx§ and §default.tsx§ (a §.txt§ file is ignored); a slot does not need both files (§default.tsx§ is only the fallback); and "hot refresh" is a dev-time term, the right words are **hard navigation** or a full page reload.

**4. Intercepting routes: §(.)§, §(..)§, §(..)(..)§, §(...)§**
- Load a route from **elsewhere** in the app **inside the current layout**, masking the navigation. Click a photo in a feed: §/photo/123§ opens as a **modal over §/feed§**. Open the same URL directly or refresh: the **full photo page** renders, no interception.
- The prefix is like §../§ but counts **route segments**, not folders: §(.)§ same level, §(..)§ one level up, §(..)(..)§ two up, §(...)§ from the root §app§. Slots do **not** count as a segment.
- **Modal recipe (parallel + intercepting):**
§§§text
app/
├─ @modal/
│  ├─ default.tsx               renders null when no modal is open
│  └─ (.)photo/[id]/page.tsx    intercepted: the modal version
├─ photo/[id]/page.tsx          the real full page (refresh or shared link)
├─ layout.tsx                   renders {children} and {modal}
└─ page.tsx                     the feed
§§§
This makes the modal **shareable by URL**, keeps it open on refresh (as a full page), closes it on browser Back, and reopens it on Forward. Other uses: a login modal plus a real §/login§ page, or a side cart.

**When you would not use them:** a simple site rarely needs parallel or intercepting routes. Reach for them for dashboards with independent panels and URL-addressable modals. Route groups and private folders are common in almost every real project.

**One-line answer:** route groups organise without changing the URL, private folders opt out of routing, parallel routes render several pages in one layout independently, and intercepting routes show another route in the current layout (usually a modal) with a full page on refresh.`,
            ["Does a route group appear in the URL?", "Why does a parallel route need a default.tsx?", "How do you build a modal that is shareable by URL and survives a refresh?", "What happens when you navigate between two different root layouts?", "Does an @slot folder count as a route segment for the (..) matcher?", "On a refresh, does default.tsx render first and then page.tsx?"], ["layout-children-prop-how-passed", "app-router-vs-pages-router"]),
          nq(G2, "error-tsx-client-component-retry-reset-global-error", "Why must error.tsx be a Client Component? What are retry vs reset, and what is global-error?", "Error boundaries need state and click handlers, so error.tsx is a Client Component; retry re-fetches, reset only clears, global-error covers the root layout.", "MEDIUM", ["Error Handling", "App Router", "Routing"],
`**Interview answer:** §error.tsx§ must be a Client Component because it is a React error boundary: it holds state (the error that was thrown) and its fallback needs user actions like a "Try again" button, and state and click handlers only exist on the client. I recover with §retry()§ (re-fetch and re-render); §reset()§ only clears the error state, and §global-error.tsx§ handles the root layout, so it defines its own §<html>§ and §<body>§.

**Detailed explanation**

**What §error.tsx§ is:** a special file that wraps its route segment and everything nested below it in a React **error boundary**. When something throws while rendering, the boundary shows the fallback UI instead of crashing the page, and the rest of the app (the layouts above it) keeps working.

**Why a Client Component**
- The Next.js docs state it directly: *error boundaries must be Client Components* (§"use client"§ at the top).
- A boundary works by keeping a "has an error" **state** and swapping in the fallback. State and lifecycle belong to the client side of React.
- The fallback needs **interaction**: a "Try again" button (§onClick§), maybe a link home, maybe a §useEffect§ to log the error. Event handlers and effects exist only in Client Components.
- A plain §<Link href="/">§ to the home page would not need the client by itself; the requirement comes from the boundary and from handlers like §retry()§.

**The error can come from the server too.** The error object is passed to the Client Component as the §error§ prop.
- Thrown in a **Client Component**: the original message is shown.
- Thrown in a **Server Component**: in production the message is a **generic one**, plus §error.digest§, a hash you can match to the server log. This stops sensitive details from leaking to the browser. (In development the message is included to help debugging.)

**§retry§ vs §reset§**
| | §retry()§ | §reset()§ |
|---|---|---|
| What it does | Re-fetches and re-renders the segment's children | Clears the error state and re-renders the children **without re-fetching** |
| Use when | Almost always: the cause may be temporary (network, API hiccup) | You have a specific reason to skip the re-fetch |

The docs recommend §retry()§. Older code uses §reset§ for the "Try again" button.

**What it catches and what it does not**
- It wraps §loading§, §not-found§, §page§ and **nested** layouts below it.
- It does **not** wrap the §layout.tsx§ or §template.tsx§ of the **same segment**: an error there is caught by the §error.tsx§ one level up.
- It does not catch errors in event handlers or in async code outside rendering; use §try/catch§ and state for those.
- To pass an error up, §throw§ it inside the error component.

**§global-error.tsx§**
- Sits in the root §app/§ folder and handles errors in the **root layout or template**, the one place §error.tsx§ cannot reach.
- It **replaces the whole document**, so it must render its own §<html>§ and §<body>§.
- It is also a Client Component, and it does not include your global styles.

**In PrepHub:** §src/app/(public)/error.tsx§ shows "Something went wrong" with a "Try again" button (§retry()§) and the digest for every public page, and §src/app/global-error.tsx§ is the last safety net for the root layout (its own §<html>§ and §<body>§, plain inline styles). We tested it by pointing the API address at nothing: the public page showed the error with the header and footer intact, and after the API came back one click on "Try again" recovered in the same document, without a reload. The admin area has no §error.tsx§ of its own yet.

**In my own words (to remember it):** §error.tsx§ is built on React's error boundary feature, which works with state (it remembers the error) and only runs on the client, so the file must be a Client Component; the fallback also shows buttons the user can click. The error can come from the server as well, but then it arrives with a generic message and a digest. §retry()§ is the "try again", §reset()§ only clears the error, and §global-error.tsx§ is for the root layout and needs its own §html§ and §body§.

**Common slips to avoid:** the file is §error.tsx§ (a §.txt§ file is ignored); the error is not only from the client; and §error.tsx§ cannot catch an error in the layout of its own segment.

**One-line answer:** error boundaries need state and click handlers, which only exist on the client, so §error.tsx§ is a Client Component; §retry§ recovers, §reset§ clears, §global-error§ covers the root layout.`,
            ["Does error.tsx catch an error thrown in the layout.tsx of the same segment?", "What is error.digest and why is it there?", "When would you use reset() instead of retry()?", "Why does global-error.tsx need its own html and body?", "Does error.tsx catch errors in event handlers?"], ["special-files-app-router", "layout-children-prop-how-passed"]),
          // ------------------------------------------------------------------ 3. Navigation and rendering
          nq(G3, "link-vs-anchor-tag-nextjs", "What is the difference between <Link> and <a> in Next.js?", "A plain link loads the whole page again; Link swaps only the page and keeps the rest.", "EASY", ["Navigation", "Routing", "App Router"],
`**Interview answer:** A plain §<a>§ makes the browser load a brand-new page, throwing away all state, while §<Link>§ navigates on the client without a reload. §<Link>§ fetches only the new page's content, keeps shared layouts and their state, and prefetches the destination in production.

**Detailed explanation**

**In one sentence:** a plain §<a>§ link makes the browser **load a brand-new page**, while a Next.js §<Link>§ **changes the page without reloading** and keeps everything that stays the same.

**What really happens when you click**
- **§<a href="/about">§:** the browser throws away the page you are on and downloads the new one from the server: the HTML, the JavaScript and the CSS, all over again. Anything the old page was "remembering" (a counter, text you typed in a box, how far you had scrolled) is gone.
- **§<Link href="/about">§:** Next.js catches the click and asks the server only for the **content of the new page** (a small piece of data, not a full page). It then swaps just that part on the screen. The header, the sidebar and other shared layouts are **not** rebuilt, so they keep their state.

**Side by side**
| | §<a>§ | §<Link>§ |
|---|---|---|
| Does the page reload? | Yes | No |
| What is downloaded | Everything again | Only the new page's content |
| What happens to the shared layout and its state | Lost | **Kept** |
| Loads the next page early (prefetch) | Never | Yes, when the link appears on screen |
| How it feels | A flash, slower | Fast and smooth |

**Is Link really different from an anchor?** §<Link>§ **is** an anchor underneath: it puts a normal §<a href>§ in the HTML. That is why search engines and screen readers treat it like any other link, why Ctrl or Cmd-click still opens a new tab, and why it still works if JavaScript has not loaded yet. Next.js simply adds the faster behaviour on top.

**See it yourself (a test I ran)**
1. Put a counter in the **root layout** and click it three times, so it shows 3.
2. Follow a §<Link>§ to another page: the counter **still shows 3**, because the layout was never rebuilt.
3. Follow a plain §<a>§ to the same page: the counter is back to **0**, because the whole page was reloaded.

In the browser's Network tab, the Link click sends a small request ending in §?_rsc=§ (the page's content only). The plain link sends a full HTML page and all the JavaScript again.

**What is prefetching?** It means loading the next page quietly in the background **before** you click, so the click feels instant. §<Link>§ does it automatically for links that are visible on the screen. Two things to remember: it only happens in a **production** build (never in §yarn dev§), and only **after the page has finished loading its JavaScript**. A plain §<a>§ never prefetches.

**When to use which**
| Use §<Link>§ | Use §<a>§ |
|---|---|
| Any link to another page **inside your own app** (menus, cards, breadcrumbs, pagination) | Links to **other websites** (add §rel="noopener noreferrer"§ with §target="_blank"§) |
| | File downloads, §mailto:§ and §tel:§ links |

PrepHub follows this rule: every internal link is a §<Link>§, and the only plain §<a>§ is the §mailto:§ link in the footer.

**Common mistakes**
1. Using §<a>§ for a link inside the app: the page reloads, the layout state is lost and nothing is prefetched.
2. Using a button with §router.push()§ for ordinary navigation: it is not a real link, so no new-tab clicks, no prefetching and nothing for search engines to follow. Keep §router.push()§ or §router.replace()§ for moving on **after an action**, such as after saving a form.
3. Expecting prefetching while developing: it only works in a production build.

**Official Next.js documentation**
- [Link component reference](https://nextjs.org/docs/app/api-reference/components/link)
- [Linking and navigating guide](https://nextjs.org/docs/app/getting-started/linking-and-navigating)
- [Prefetching guide](https://nextjs.org/docs/app/guides/prefetching)

**One-line answer:** §<a>§ asks the browser for a whole new page, but §<Link>§ is an anchor that Next.js upgrades: it keeps the shared layouts and their state, downloads only the new page's content, and prefetches visible links in production.`,
            ["Why does the layout state survive a Link navigation?", "Why does an <a> link never prefetch?", "Does Link work for external URLs?"], ["lab-link-vs-anchor-and-layouts"]),

          nq(G3, "rsc-ssr-ssg-isr-csr-ppr-explained", "Explain RSC, SSR, SSG, ISR, CSR and PPR in Next.js", "The rendering vocabulary, mapped to what Next.js 16 actually does.", "MEDIUM", ["Rendering", "Cache Components", "Glossary"],
`**Interview answer:** RSC runs only on the server and sends no JavaScript; SSG builds once at build time, SSR builds on every request, ISR refreshes static pages in the background, and CSR builds in the browser. PPR (partial prerendering) combines them in one route: a static shell is sent first and the dynamic parts stream in, which is what Cache Components does in Next.js 16.

**Detailed explanation**

| Term | Meaning | In the App Router |
|---|---|---|
| **RSC** (React Server Component) | A component that runs only on the server and sends no JavaScript | The default for pages and layouts |
| **RSC payload** | A compact description of the rendered RSC tree | What a §<Link>§ navigation fetches (§?_rsc=§) |
| **SSG** (static site generation) | Built once at build time | **Prerendering** (§○§ in the build report) |
| **SSR** (server-side rendering) | Built on the server for each request | **Dynamic rendering** (§ƒ§, or a streamed part) |
| **ISR** (incremental static regeneration) | Static pages refreshed in the background | §revalidate§ (classic) or §"use cache"§ with §cacheLife§; the old value is served once while it refreshes |
| **CSR** (client-side rendering) | The browser builds the content | A Client Component that fetches in §useEffect§ |
| **PPR** (partial prerendering) | A static shell plus dynamic parts in one route | §◐§: the shell is sent first, the rest streams in |

**Measured in the labs**
- **SSG:** the time stayed frozen at the build time on every reload. **SSR:** a new time on every request.
- **ISR:** with §revalidate = 15§, after 15 s the next reload still showed the old time (and started a refresh); the one after showed the new time.
- **CSR:** the time was not in the server HTML at all (only §…§), because it appears after hydration.
- **PPR:** first byte in about 3 ms (the shell), results about 1.5 s later.

**Two terms people mix up:** **PPR** is a rendering mode; **partial prefetching** is a link feature (prefetch one shared App Shell per route). They are separate settings.

**How I would say it in one breath:** RSC is where code runs; SSG, SSR and ISR are when HTML is built (build, per request, refreshed in the background); CSR is the browser building it; PPR mixes static and dynamic in one page.`,
            ["Which of these is the default in the App Router?", "How does ISR map to cacheLife?", "What is the difference between PPR and partial prefetching?"], ["lab-glossary-rsc-ssr-ppr", "lab-classic-ssg-ssr-isr-csr"]),

          nq(G3, "nextjs-prefetching-how-it-works", "How does prefetching work in Next.js, and how do you control it?", "Link prefetches on viewport entry in production; you tune it per link.", "MEDIUM", ["Navigation", "Prefetching", "Caching"],
`**Interview answer:** In a production build, §<Link>§ prefetches its destination in the background when it enters the viewport, so the click can complete from data already on the client. Static routes are prefetched in full, dynamic ones partially or not at all, and you control it with §prefetch={false}§ or a hover-only pattern; it never runs in §next dev§.

**Detailed explanation**

**In short:** in a **production** build, each §<Link>§ prefetches its destination in the background when it enters the viewport, so the click can complete from data already on the client.

**What it does**
- Triggers: link in the viewport, then links showing intent (hover or touch); newer links replace older ones; links scrolled away are dropped (a small task queue).
- Static route: prefetched **in full**. Dynamic route: skipped, or partially prefetched when it has a loading boundary.
- Prefetched RSC payloads are kept in an in-memory **client cache**, keyed by segment. Moving between siblings reuses the parent layout.
- It never runs in §next dev§, only in production.

**Controls**
| Prop | Effect |
|---|---|
| (default) | Prefetch when in the viewport |
| §prefetch={false}§ | Never prefetch; static routes load on click, dynamic ones render on the server first |
| §prefetch={active ? null : false}§ with §onMouseEnter§ | Prefetch **only on hover** |
| §prefetch={true}§ | Full prefetch (changes meaning with partial prefetching) |

**What I measured (30 links, production build)**
- Default links: only the 12 in view were prefetched (16 requests, about 23.7 KB).
- A hover-only link: nothing until I hovered it; then exactly that link.
- Links far below the fold: prefetched only when I scrolled to them.
- §prefetch={false}§ links: 0 requests until clicked.
- **Client cache:** opening a page, going back and opening it again within its 5-minute stale time showed the same "built at" time and made no new request.

**Partial prefetching** (§partialPrefetching: true§, needs Cache Components): a link prefetches one shared **App Shell** per route. In my lab it produced no separate prefetch requests at load; I did not determine where the shell came from, so verify in your own DevTools.`,
            ["Why doesn't prefetching happen in next dev?", "How do you stop a huge list of links from prefetching everything?", "What does the client cache key on?"], ["lab-prefetching-and-client-cache"]),

          nq(G3, "streaming-vs-blocking-navigation-slow-network", "How do Suspense and streaming change navigation to a slow page?", "A fallback lets the navigation switch at once; without one the old page waits.", "MEDIUM", ["Streaming", "Suspense", "Navigation"],
`**Interview answer:** With a §<Suspense>§ boundary the browser switches to the new page immediately and shows the fallback while the slow part streams in. Without one the old page stays on screen until the server finishes, so you use §useLinkStatus§ for feedback or add a Suspense fallback around the slow part.

**Detailed explanation**

**In short:** with a §<Suspense>§ boundary the browser switches to the new page **immediately** and shows the fallback while the slow part streams in. Without one, the **old page stays on screen** until the server finishes.

**Measured (two pages, each with 2 s of server work)**
| | Blocking page (no Suspense) | Streamed page (Suspense fallback) |
|---|---|---|
| After 150 ms | Still the old page | **New page with a skeleton** |
| After about 2.3 s | New page appears | Content replaces the skeleton |
| Feedback | Only a link spinner (§useLinkStatus§) | The skeleton itself |

**Streaming order on one page (shell plus three boundaries of 0.3 s, 1 s and 2 s):** first byte at 44 ms, then the parts at about 315 ms, 1014 ms and 2015 ms, each as its own chunk. The shell never waits for them.

**Giving feedback on slow networks**
- §useLinkStatus§, used inside a §<Link>§, gives a §pending§ flag from the click until the navigation finishes. Debounce it (start invisible, add a short delay) so fast navigations do not flicker.
- Prefer a Suspense fallback around the slow part so the navigation switches at once.
- Test with DevTools → Network → throttling → Slow 4G.

**Cache Components note:** a route with request-time data and no Suspense fails the build (*runtime data during prerendering*). The blocking page needed §export const instant = false§ to allow it.`,
            ["Why does the blocking page keep showing the old page?", "Where must useLinkStatus be called?", "What does instant = false allow?"], ["lab-streaming-and-slow-networks"]),

          nq(G3, "server-rendering-client-rendering-and-hydration", "Explain server rendering, client rendering and hydration in Next.js", "Where each part runs, what the browser gets, and how hydration makes the HTML interactive.", "MEDIUM", ["Rendering", "Hydration", "Server Components", "Client Components"],
`**Interview answer:** Server rendering builds content on the server and sends HTML plus an RSC payload, client rendering builds or updates it in the browser with JavaScript, and hydration is when React attaches handlers to the server HTML so Client Components become interactive. The page is visible before hydration but only usable after it, so keeping Client Components small speeds that up.

**Detailed explanation**

**In short:** **server rendering** builds content on the server and sends it as HTML. **Client rendering** builds or updates content in the browser with JavaScript. **Hydration** is the step where React connects the server's HTML to the running Client Components, so the page becomes interactive.

**What the browser receives on the first visit** (the official docs)
1. **HTML** shows a fast, non-interactive preview.
2. **RSC payload** (a compact description of the rendered Server Components) lines up the server and client trees.
3. **JavaScript** hydrates the Client Components.

§§§text
Server: render → HTML + RSC payload ───►  Browser: show HTML (you SEE it)
                                          load JavaScript
                                          hydrate               (you can USE it)
                                          useEffect, fetches, updates
§§§

**The two kinds of component**
| | Server Component | Client Component (§"use client"§) |
|---|---|---|
| Runs on the server | Once | Once, for the first HTML |
| Runs in the browser | **Never** | Yes (hydration, then updates) |
| JavaScript sent | None | Its code and imports |
| Can use state, effects, handlers, §window§ | No | Yes |
| Can read a database or secrets | Yes | No |
| In the first HTML | Full content | Its first state (often "Loading…") |

**The common misunderstanding.** A Client Component is **not browser-only**. §"use client"§ is a **file-level** directive (written at the top of the file, not on a function) that marks code as part of the browser bundle. The server still renders it once so the first HTML has content. Only §next/dynamic§ with §ssr: false§ (allowed only inside a Client Component) skips the server pass. After the first load, a §<Link>§ navigation renders Client Components in the browser alone, from the prefetched RSC payload.

**Why hydration exists.** HTML is text: it can show a button, but cannot contain the §onClick§ function or a §useState§ value. So React runs the Client Components again in the browser, **adopts the existing HTML elements** instead of rebuilding them, attaches handlers and state, and then runs effects.

**Worked example:** a §Counter§ with §useState(0)§ and an §onClick§. The server pass outputs §<button>Clicked 0</button>§ (the handler is dropped). The browser pass creates the state and handler and connects them to that button.

**Why both passes must match.** A difference is a **hydration mismatch**. Typical causes: §Date.now()§, §Math.random()§, §localStorage§, §window§, time zones. The fix: render neutral output first and fill it in inside §useEffect§ (PrepHub's "12s ago" counter and its study checklist do exactly this).

**What I measured**
- A Server Component list was in the HTML and visible after about 21 to 34 ms; a Client Component list showed only "Loading…" in the HTML and appeared after about 1.95 s.
- PrepHub's study checklist (a Client Component) has all 68 checkboxes in the server HTML, disabled.
- A checkbox had no React properties before hydration and three after.
- In a background browser tab, the streamed part of the page did not hydrate until the tab came to the front.

**Costs and how to reduce them.** All Client Components' code downloads and runs again; the gap between "visible" and "usable" is the cost. Server Components never hydrate, so keep §"use client"§ on the smallest interactive pieces, pass Server Components as §children§, keep bundles small, and use §<Suspense>§ so parts can hydrate independently.

**Where I used each in PrepHub:** lessons and topic pages are Server Components; §AccountLink§ is a Client Component (so the cached pages stay identical for everyone); the login form and the admin screens are Client Components; the checklist is a Client Component.

**Official documentation**
- [Server and Client Components (Next.js)](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Glossary: RSC payload, hydration, prerendering (Next.js)](https://nextjs.org/docs/app/glossary)
- [Lazy loading and ssr: false (Next.js)](https://nextjs.org/docs/app/guides/lazy-loading)
- [Hydration errors (Next.js)](https://nextjs.org/docs/messages/react-hydration-error)
- [hydrateRoot (React)](https://react.dev/reference/react-dom/client/hydrateRoot) and ["use client" (React)](https://react.dev/reference/rsc/use-client)

**One-line answer:** the server renders HTML (and an RSC payload) so users and crawlers see content at once; the browser runs Client Components again to hydrate, which is when the static HTML becomes interactive.`,
            ["Is a Client Component rendered on the server?", "Why can't HTML carry an onClick handler?", "What causes a hydration mismatch, and how do you avoid it?", "How do Client Components render on later Link navigations?", "How would you make a component truly browser-only?"], ["server-client-rendering-and-hydration", "lab-server-vs-client-and-hydration"]),

          nq(G3, "hydration-what-it-is-and-why-it-matters", "What is hydration, and why does it matter?", "Attaching event handlers to server HTML; until then the page looks ready but is not.", "MEDIUM", ["Rendering", "Hydration"],
`**Interview answer:** Hydration is React attaching event handlers and state to HTML the server already sent, so the page becomes interactive; until it finishes the page looks complete but does not respond. It matters because large client bundles delay it, §<Link>§ cannot prefetch until hydrated, and only Client Components hydrate, so moving logic to Server Components helps.

**Detailed explanation**

**In short:** **hydration** is React attaching event handlers (and state) to the HTML the server already sent, so the page becomes interactive. Until it finishes, the page **looks** complete but clicks do nothing.

**What I measured:** a button in the server HTML was visible immediately. The lab kept the browser's main thread busy for about 1.5 s on the first client render, so after a hard refresh the page was visibly frozen for that long, and the box note changed from "not interactive yet" to "Hydrated" when it finished. I did not measure whether a click inside that window is delayed or lost. A Client Component list that fetches in §useEffect§ showed only "Loading…" in the HTML, while a Server Component list was fully present.

**Why it matters**
- Large JavaScript bundles delay hydration, so interactivity arrives late.
- §<Link>§ is a Client Component: it **cannot prefetch until it has hydrated**.
- Only **Client Components** hydrate; Server Components send no JavaScript, which is a major reason to keep logic on the server.

**How to improve it**
- Move work from client to server where possible (Server Components).
- Reduce bundle size (§@next/bundle-analyzer§ helps find large dependencies).
- React's selective hydration hydrates parts as they stream in.

**Why does React render a Client Component again in the browser?** A Client Component runs **twice, in two places**: once on the server to produce the HTML, and once in the browser during hydration (the "first client render"). The HTML contains no event handlers and no state, because functions and state cannot be written into HTML, so React must run the same component code in the browser to know where handlers and state belong. It does not paint anything new with that run: it builds its own picture and **compares it with the HTML already on the screen**. If they match, React keeps the DOM and attaches the handlers and state; if they differ, that is a hydration mismatch. Server Components never run in the browser, so they cannot mismatch.
§§§text
Server:  run component  → HTML          (user sees it, but it is not interactive)
Browser: JS loads → run the SAME component again → compare with the HTML → same? attach handlers : mismatch
§§§
The two runs happen in different environments, so anything that depends on the environment can differ: §typeof window§ (undefined on the server), the time, a random number, the locale and timezone.

**What causes a hydration mismatch?** After the JavaScript loads, React renders the Client Components again in the browser and compares the result with the HTML the server sent. A **mismatch** happens when the two differ, usually because the render depends on something that differs between server and browser.
| Cause | Example |
|---|---|
| Time or randomness in render | §new Date()§, §Date.now()§, §Math.random()§ |
| Browser-only values in render | §typeof window !== "undefined" ? a : b§, §localStorage§, §window.innerWidth§ |
| Locale or timezone formatting | §date.toLocaleString()§ (server in UTC, browser in the visitor's zone) |
| Invalid HTML nesting | §<p>§ inside §<p>§, §<div>§ inside §<p>§, §<a>§ inside §<a>§ (the browser repairs the markup first) |
| Different data on each side | the client renders something other than what the server rendered |
| Things outside React | browser extensions, or a script that edits the DOM before hydration |

React logs a warning with the difference and may throw away the server HTML for the nearest Suspense boundary and render that part again on the client: you lose speed and can see a flash. Server Components do not hydrate, so they cannot mismatch.

**How to fix a mismatch**
- Do browser-only work after mount, in §useEffect§ (the first render matches the server, the second one updates), as in the "Layout vs template" demo.
- Make values deterministic: fixed locale and timezone for dates, §useId§ instead of random ids.
- Read browser stores with §useSyncExternalStore§ and a §getServerSnapshot§.
- For a component that truly cannot render on the server, load it with §next/dynamic§ and §ssr: false§ (from a Client Component).
- Fix invalid HTML nesting.
- For one unavoidable difference (a timestamp, an attribute set by a script) use §suppressHydrationWarning§ on that single element; it only hides the warning one level deep.

**How to debug a hydration mismatch**
1. **Read the error.** In development you get a readable message with the difference between server and client (a text or attribute) and the component stack. In production it is minified: §Minified React error #418§ means a **text content** mismatch (seen in the live demo), and the message links to §react.dev/errors/<code>§ for the full text. Reproduce in dev to get the readable version.
2. **Compare the two versions of the page.** *View page source* (or §curl§) shows the **server HTML**; the Elements panel shows the DOM **after** hydration. The difference is the bug.
3. **Find the component** from the stack, then check the causes table: a §window§ or §localStorage§ branch, §Date§, §Math.random()§, locale or timezone formatting, invalid nesting (§<div>§ in §<p>§), data that differs between server and client.
4. **Rule out things outside your code:** open the page in a private window with extensions off (extensions and scripts that edit the DOM before hydration cause mismatches), and look for a third-party script.
5. **Isolate:** comment out the suspect component, or load it with §next/dynamic§ and §ssr: false§ as an experiment; wrapping parts in their own §<Suspense>§ boundaries limits the damage, because React re-renders only up to the **nearest Suspense boundary**.
6. **Fix the cause** (effect after mount, deterministic values, §useSyncExternalStore§, valid HTML), not the warning.
7. **Verify** with a production build: no §#418§-style errors in the console, and add an E2E test (Playwright) that fails if the console logs an error containing "Hydration" or "Minified React error".

**Try it live:** the [hydration mismatch demo](/examples/nextjs/hydration-mismatch) shows three panels: A breaks hydration (console error #418, the text re-renders as "browser"), B fixes it with §useEffect§ (no error), and C hides the warning with §suppressHydrationWarning§ but the screen **keeps the server text** while the code says otherwise, which is why suppressing is not a fix.

**In PrepHub:** the root layout has §suppressHydrationWarning§ on §<html>§ because a tiny script sets §data-theme§ from §localStorage§ before React hydrates (no flash of the wrong theme). That attribute differs from the server HTML on purpose.

**In my own words (to remember it):** hydration is how React makes server-rendered HTML interactive. The server sends HTML, so the page shows up but it is like static HTML: React buttons and state do not work yet. When the JavaScript has loaded, React renders the Client Components again in the browser, checks that the result matches the HTML, and attaches the event handlers and state. Only Client Components hydrate; Server Components send no JavaScript.

**In my own words, the date example:** the page is rendered on the server and the HTML is sent to the browser. For a Client Component, React runs the component again in the browser and compares the result with the server HTML. If the component prints §new Date()§, the server prints its time and the browser computes a different one, so the outputs differ and that is a hydration mismatch. The fix is to compute the time once and pass it down as a prop, or to set it after mount in an effect.

**Precision points:** React re-runs only the **Client Components** (not Server Components) and compares; it does not repaint the whole page unless something differs. A mismatch happens only when the **visible output** differs (a date alone may match, a time with seconds will not). With Cache Components, §Date.now()§ in a prerendered page is also flagged at build time.

**Common slips to avoid:** it is React that hydrates, not Next.js; plain links and forms still work before hydration; and §suppressHydrationWarning§ is not a general fix.

**Related terms:** **CSR** builds content in the browser; **hydration** only revives server-rendered HTML.`,
            ["Why can a button be visible but unresponsive?", "How does hydration relate to prefetching?", "Do Server Components hydrate?", "How do you debug a hydration mismatch in production, where the error is minified?"], ["lab-server-vs-client-and-hydration"]),

          nq(G3, "prerendering-vs-dynamic-rendering-cache-components", "What is the difference between prerendering and dynamic rendering, and what does Cache Components change?", "Build-time or cached output vs per-request output; the flag decides how a route mixes them.", "HARD", ["Rendering", "Cache Components", "Caching"],
`**Interview answer:** Prerendering produces HTML and an RSC payload at build time (or on revalidation) and stores it, while dynamic rendering happens when a request arrives. Cache Components lets one route do both, a static shell plus streamed dynamic parts, so the first byte is fast even though the total time for slow data is the same.

**Detailed explanation**

**In short:** **prerendering** produces HTML and an RSC payload at build time (or during revalidation) and stores it; **dynamic rendering** happens when a request arrives. **Cache Components** lets one route use both: a static shell plus streamed dynamic parts.

**Measured: the same slow page (1.5 s of server work, median of 6)**
| | Flag ON (Cache Components) | Flag OFF (classic) |
|---|---|---|
| How the route reads §searchParams§ | Inside §<Suspense>§ | No Suspense, so the whole route is dynamic |
| Build report | §◐§ partial prerender | §ƒ§ dynamic |
| First byte | **3 ms** (the static shell) | **1509 ms** (waits for everything) |
| Total | 1511 ms | 1509 ms |

The total time is the same; what changes is **how soon the user sees something**.

**What the board showed (ON)**
- Static and long-cached boxes: unchanged on reload.
- A dynamic box: a new time every request.
- A box cached for 10 s: after expiry the next reload showed the **old** value once while a refresh ran, then the new one (stale-while-revalidate).

**What changes with the flag**
- Default flips from "cached unless you opt out" to **dynamic unless you opt in** with §"use cache"§.
- Request data must sit inside §<Suspense>§.
- §revalidate§, §dynamic§, §dynamicParams§ and §fetchCache§ exports are rejected; unknown slugs are rejected with §notFound()§ (the HTTP status can still be 200 when it fires inside a streamed part).

**One-line answer:** prerendering is build-time output, dynamic rendering is per-request output, and Cache Components lets a single page ship the prerendered part immediately and stream the rest.`,
            ["Why was the total time the same in both modes?", "What does the build report symbol ◐ mean?", "Why is the 404 status 200 for an unknown slug?"], ["lab-prerendering-dynamic-and-ppr", "cache-components-what-happens-when-true"]),
          nq(G3, "ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how", "SSR vs SSG vs ISR vs CSR: what, why, where, how, and the trade-offs", "SSG builds once, SSR on every request, ISR is SSG that refreshes itself, CSR builds in the browser; Next.js 16 mixes them per page and per component.", "MEDIUM", ["Rendering", "Caching", "SSR", "SSG", "ISR"],
`**Interview answer:** SSG builds a page once at build time, SSR builds it on the server for every request, ISR is SSG that refreshes itself in the background after a time or on demand, and CSR builds it in the browser with JavaScript. I choose by how fresh and how personal the data is, and by how much SEO and first-paint speed matter; in Next.js 16 it is decided per page and even per component, not per app.

**Detailed explanation**

**The four, side by side**
| | SSG (static site generation) | SSR (server-side rendering) | ISR (incremental static regeneration) | CSR (client-side rendering) |
|---|---|---|---|---|
| **What** | HTML built once, served as a stored file | Server renders HTML on every request | Static page that rebuilds itself in the background | Browser gets a shell plus JavaScript, then fetches data and builds the UI |
| **When the HTML is made** | Build time | Every request | Build time, then refreshed after a time or on demand | In the browser |
| **Why use it** | Fastest and cheapest for content that rarely changes | Always-fresh or per-user data | Static speed with bounded staleness, no full rebuild | Private, highly interactive screens |
| **Where it runs** | Build machine, then a CDN or cache | Your server on each request | A server-side cache, often at a CDN | The visitor's browser |
| **Next.js 16 (App Router)** | Prerendering (§○§ in the build report; §●§ with §generateStaticParams§) | Dynamic rendering (§ƒ§), or a streamed dynamic part | §"use cache"§ + §cacheLife§ (time) and §cacheTag§ + §revalidateTag§ (on demand) | A Client Component that fetches in §useEffect§ or with TanStack Query |
| **Strengths** | Fastest first byte, cheap, great SEO | Always fresh, can read cookies and headers, good SEO | Static speed, fresh enough, only the expired page is rebuilt | Instant interactions after load, simple model |
| **Trade-offs** | Stale until the next build; long builds with many pages | Slower first byte, server cost per request | Visitors can see slightly old data; needs a refresh strategy | Blank or skeleton first, weak SEO, more JavaScript, request waterfalls |
| **Best for** | Docs, blogs, marketing pages | Dashboards, carts, search results | Large content sites that change sometimes | Admin panels, editors behind a login |

**How each one works**
- **SSG:** at §next build§ the server renders the page and stores the HTML and the RSC payload. Every visitor gets that file. In the lab the time shown stayed frozen at the build time on every reload.
- **SSR:** a request arrives, the server runs the components (reading cookies, headers or the database), and sends HTML. In the lab a new time appeared on every reload.
- **ISR:** like SSG, but the stored page has an expiry rule. Timeline with §revalidate§ = 60 s:
§§§text
t=0     page built and cached
t=30s   visitor A: cached page, instant
t=70s   visitor B: gets the OLD page instantly and triggers a background rebuild
t=71s   rebuild done, cache replaced
t=80s   visitor C: gets the NEW page
§§§
  The first visitor after expiry does **not** wait; they get the old page once. "Incremental" means page by page, not the whole site.
- **CSR:** the server sends a small HTML shell. The browser downloads JavaScript, calls the API and builds the content. The HTML contains only "Loading…" until then.

**Writing ISR in Next.js 16 (Cache Components on)**
§§§ts
async function getTopics() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 }); // the time rule
  cacheTag("content");                                    // a name for on-demand purge
  return fetchTopics();
}
// in a Server Action after an admin saves:
revalidateTag("content", { expire: 0 });
§§§
§revalidate§ is the ISR timer, §expire§ drops an entry nobody visits, §stale§ is how long the browser may reuse it. Classic (before Cache Components) used §export const revalidate = 60§ on the page; with §cacheComponents: true§ that route export is rejected.

**What changed with Cache Components and PPR**
The old per-route labels blur. One route can have a **static shell** (SSG-like), a **cached section** (ISR-like) and a **dynamic section** (SSR-like), streamed in behind a §<Suspense>§ boundary. That mix is **partial prerendering (PPR)**, shown as §◐§ in the build report. Client Components inside it still hydrate.

**How I decide**
1. Is the content the same for everyone? If **no**, it is SSR (or CSR behind a login).
2. How fresh must it be? Frozen until deploy is fine: SSG. A minute or an hour of staleness is fine: ISR. Exact now: SSR.
3. Does a crawler need to see it? Then SSG, ISR or SSR, not CSR.
4. Is it a private, interactive screen? CSR.

**In PrepHub**
- **Public content pages:** cached and refreshed with §cacheLife§ (about 60 s; the response carries §s-maxage=60, stale-while-revalidate=3540§) and purged on save with §revalidateTag§: ISR behaviour. Where request data is read, a Suspense boundary gives a static shell with a streamed part (§◐§).
- **Search:** rendered on the server per request, because the query comes from §searchParams§: SSR.
- **Admin:** client rendering with TanStack Query behind a login, where SEO does not matter: CSR.
- **Where ISR runs when self-hosted:** each instance has its own cache by default, so with many instances use a shared cache handler (for example Redis) so purges reach every instance.

**In my own words (to remember it):** SSG builds the whole static HTML at build time, caches it and serves it until the next build, so it never changes in between. ISR, incremental static regeneration, also starts with a cached static page, but I set an expiry time. After it expires, the first request still gets the old page while the page is regenerated in the background, and the next visitors get the new HTML. It works page by page, not for the whole site, and I can also refresh a page earlier on demand with §revalidateTag§.

**SSR with §"use cache"§: who is actually hit?** A page can be server-rendered on every request and still avoid backend work, because §"use cache"§ stores the result of a **function** inside the Next.js server.
| Step (user searches "closure") | First time | Same search again (still fresh) |
|---|---|---|
| Browser sends a request to the Next.js server | Yes | Yes, unless the browser router cache already has the page for the §stale§ window (minimum 30 s) |
| Next.js renders the dynamic part (SSR) | Yes | Yes |
| The cached function runs and calls the API or database | **Yes (miss)** | **No (hit)** |
| Backend API and database | **Hit** | **Not hit** |
The saving is on the **backend** (API and database) and on the cached work, not the request to the Next.js server. A different id or search term is a different cache key, so each new value costs one backend call, then repeats are served from the cache. It does **not** help a §fetch§ made from the browser (the directive works only on the server). Caveats: the cache is **per instance** (each ECS task has its own), entries **expire** by §cacheLife§, every distinct search text creates an entry in a 50 MB LRU, and per-user results need the user id in the arguments.

**In my own words (to remember it):** for SSR the user requests a page and the Next.js server renders it and sends it to the browser. If the page calls a function with §"use cache"§, the first time with a given id or search term the function calls the API and the result is stored. If the same value is requested again before it expires, the request still reaches the Next.js server and the page is still rendered, but the function returns the stored result and does not call the backend. So caching reduces the load on the API and database, not the request to the Next.js server itself.

**Common slips to avoid**
- "SSG means no JavaScript": it still hydrates its Client Components.
- "SSR is always better for SEO": SSG and ISR are just as good and faster.
- "ISR rebuilds the whole site": only the pages that expired.
- "Only some part of the page is cached at first": the whole page is built and cached, like SSG ("incremental" means page by page).
- "The page regenerates the moment the time is up": the first request after expiry triggers the rebuild, and that visitor still gets the old page.
- "ISR is a mode you switch on": in Next.js 16 it is just caching rules (§cacheLife§, tags).
- "It is chosen per app": it is chosen per page, even per component.
- Putting per-user content (a cart, the signed-in name) in a cached page: it would be cached for everyone.

**One-line answer:** SSG is built once, SSR on every request, ISR is SSG that refreshes itself, CSR is built in the browser; Next.js 16 mixes them in one route with a static shell and streamed dynamic parts.`,
            ["What happens to the first visitor after an ISR page expires?", "How do you write ISR in Next.js 16 with Cache Components?", "Why is CSR a poor fit for a public blog?", "Where does ISR run when you self-host on several containers?", "How does partial prerendering mix these modes in one route?"], ["rsc-ssr-ssg-isr-csr-ppr-explained", "prerendering-vs-dynamic-rendering-cache-components", "cache-components-cache-life"]),
          nq(G4, "server-vs-client-components-when-to-use", "What are Server Components and Client Components, when do you use each, and where does \"use client\" go?", "Server Components run only on the server and ship no JavaScript; Client Components hydrate in the browser and are marked with use client at a boundary.", "MEDIUM", ["Server Components", "Client Components", "App Router"],
`**Interview answer:** In the App Router every component is a Server Component by default: it runs only on the server, can read data and secrets directly, and sends no JavaScript to the browser. I add §"use client"§ only to the small interactive parts that need state, effects, event handlers or browser APIs, because the directive marks a boundary and everything that file imports becomes part of the client bundle.

**Detailed explanation**

**What they are**
- **Server Component:** rendered on the server into the RSC payload (a compact description of the UI). It can be §async§, query a database, read §process.env§ secrets, and it never runs in the browser.
- **Client Component:** a file that starts with §"use client"§. It still renders once on the server for the first HTML, then **hydrates** in the browser so it can hold state and respond to events.

**Why this split exists**
- **Less JavaScript:** Server Component code and its dependencies (a Markdown parser, a date library) never reach the browser.
- **Safe data access:** secrets, database calls and internal APIs stay on the server.
- **Faster first paint:** data is fetched close to the source and streamed, instead of the browser downloading a bundle and then fetching.

**Where to use which**
| Use a **Client Component** when you need | Use a **Server Component** when you need |
|---|---|
| State and event handlers (§useState§, §onClick§, §onChange§) | To fetch data from a database or API |
| Effects and lifecycle (§useEffect§) | To use API keys and tokens without exposing them |
| Browser-only APIs (§localStorage§, §window§, geolocation) | To reduce the JavaScript sent to the browser |
| Custom hooks, context providers, most third-party UI libraries | To stream content and improve First Contentful Paint |

**How the boundary works**
- §"use client"§ declares a **boundary** between the server and client module graphs. The file with the directive, **everything it imports, and the components it renders directly** go into the client bundle. You do not repeat the directive in each child.
- Put it **low in the tree**: a page stays a Server Component and renders a small §<LikeButton>§ that is the Client Component. If you put it on a whole layout, the whole subtree becomes client code.
- A Server Component can pass **serializable props** (strings, numbers, plain objects, even Server Actions) to a Client Component. Functions and class instances cannot be passed as props.
- A Client Component **cannot import a Server Component**, but it can **render one it receives as §children§** (or any prop), because the server renders it first. This is the interleaving pattern.
- Context providers must be Client Components, so wrap them in a small client file and render it from the Server layout with §{children}§ inside.
- Use §import "server-only"§ in modules that must never reach the browser; a wrong import becomes a build error.

**Real-time example**
§§§tsx
// app/[id]/page.tsx  (Server Component, no "use client")
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);          // database or API call on the server
  return (
    <main>
      <h1>{post.title}</h1>
      <LikeButton likes={post.likes} />    {/* only this is shipped as JS */}
    </main>
  );
}

// app/ui/like-button.tsx  (Client Component)
"use client";
import { useState } from "react";
export function LikeButton({ likes }: { likes: number }) {
  const [count, setCount] = useState(likes);
  return <button onClick={() => setCount((c) => c + 1)}>{count} likes</button>;
}
§§§
The title, the data fetch and the post text cost the browser zero JavaScript. Only the button's code is downloaded and hydrated.

**In PrepHub:** public pages (home, topics, sections, entries) are Server Components that call §serverFetch§. Admin screens are Client Components with TanStack Query, behind a login. The side panel's highlight uses a small Client Component (§useSelectedLayoutSegment§) inside a Server layout.

**What happens on the first load:** the server sends HTML (a fast, non-interactive preview), the RSC payload (lines up the server and client trees) and JavaScript, which hydrates only the Client Components. On later navigations the RSC payload is fetched, and Client Components render entirely in the browser.

**Common mistakes**
- Putting §"use client"§ at the top of a page "just in case": the whole page becomes client code and loses server-only benefits.
- Importing a database client or secret in a Client Component (a build error with §server-only§, a leak without it).
- Reading §localStorage§ in render: it is undefined on the server and causes a hydration mismatch.
- Thinking Client Components do not run on the server: they do, once, for the first HTML.
- Passing a function or class instance from server to client props.

**One-line answer:** default to Server Components, push §"use client"§ down to the small interactive leaves, and pass data down as serializable props.`,
            ["Can a Client Component render a Server Component?", "Why are Context providers Client Components, and where do you place them?", "What can and can't be passed as props from a Server to a Client Component?", "What does server-only do?", "If I add use client to a layout, what changes?"], ["hydration-what-it-is-and-why-it-matters", "rsc-ssr-ssg-isr-csr-ppr-explained"]),
          nq(G4, "server-actions-what-and-how-to-secure", "What are Server Actions, how do you use them, and how do you secure them?", "Async server functions you call from forms or handlers over a POST; they are public endpoints, so verify auth and validate input inside each one.", "MEDIUM", ["Server Actions", "Security", "Mutations"],
`**Interview answer:** A Server Action is an async function marked §"use server"§ that runs on the server and that you call from a form or an event handler; Next.js sends it as a POST and can return the updated UI in the same round trip. Because anyone can POST to it directly, every action must verify authentication and authorization itself, validate its input, and return only the data the UI needs.

**Detailed explanation**

**What they are**
- A **Server Function** is an async function that runs on the server and is called from the client through a network request. Used for mutations (create, update, delete), it is called a **Server Action**.
- You mark it with §"use server"§: at the top of the function body (inline in a Server Component) or at the top of a file (a file of actions you can import into Client Components). You cannot define one inside a Client Component, but you can import one.
- Actions are used with §<form action={...}>§ or §formAction§ on a button (this runs inside a React transition automatically), or from event handlers and effects in Client Components.

**Why use them**
- No hand-written API route and §fetch§ for simple mutations; less boilerplate and type safety end to end.
- **Progressive enhancement:** a form in a Server Component works even before JavaScript has loaded.
- One round trip can return the **new data and the updated UI**, and you can refresh the cache with §revalidatePath§, §revalidateTag§ or §updateTag§, or call §redirect§.

**How to write one**
§§§ts
"use server";
import { z } from "zod";
import { revalidateTag } from "next/cache";

const schema = z.object({ title: z.string().min(3).max(120) });

export async function createPost(formData: FormData) {
  const session = await auth();                       // 1. who is calling?
  if (!session?.user) throw new Error("Unauthorized");
  const input = schema.safeParse({ title: formData.get("title") });   // 2. validate
  if (!input.success) return { error: "Invalid title" };
  await db.post.create({ data: { title: input.data.title, authorId: session.user.id } }); // 3. authorize + mutate
  revalidateTag("posts", { expire: 0 });              // 4. refresh the cache
  return { ok: true };                                // 5. return only what the UI needs
}
§§§
In the UI: §<form action={createPost}>§ in a Server Component, or §useActionState(createPost, null)§ in a Client Component to show pending state and errors.

**How to secure them (the interview heart)**
1. **Treat every action as a public POST endpoint.** It can be called directly, even if no page imports it. A page-level redirect does **not** protect the action: it is a separate entry point.
2. **Authenticate and authorize inside each action.** Check who the user is, and whether they may act on **this resource** (prevents IDOR: editing someone else's record by changing an id).
3. **Validate all input** (form data, ids, params) on the server, for example with Zod; client-side validation is only a convenience.
4. **Control return values.** They are serialized to the client, so never return raw database rows.
5. **Rate limit** expensive actions (emails, writes) and keep secrets in a server-only data layer.
6. **Built-in protections** (helpful, not a replacement): encrypted, non-deterministic action IDs that are recalculated between builds, and unused actions removed from the client bundle. Only POST can invoke an action.
- For larger apps, put auth and database logic in a **Data Access Layer** (§server-only§ module) and keep the action thin.

**Real-time example in PrepHub:** §revalidatePublicSite§ in §src/app/actions.ts§ purges the cached public pages after an admin saves. Anyone can POST to it, so it first asks the API with the caller's own cookies who they are, and throws unless they have §admin.access§. Then it calls §revalidateTag("content", { expire: 0 })§.

**What Next.js protects for you (and what it does not)**
- **CSRF origin check:** an action is a POST, and Next.js compares the §Origin§ header with the §Host§ (or §X-Forwarded-Host§) header and aborts the request if they differ (§Invalid Server Actions request§). Together with §SameSite§ cookies this blocks most cross-site form posts.
- **Behind a reverse proxy or another domain:** the check can fail for your own users; list the trusted domains in §serverActions.allowedOrigins§ (for example §["my-app.com", "*.my-app.com"]§) instead of turning anything off.
- **Body size:** the action body is limited (1 MB by default per the docs); raise it with §serverActions.bodySizeLimit§ only for real upload needs, and prefer a signed upload straight to storage.
- **Closed-over variables are encrypted:** an inline action in a Server Component can capture variables; Next.js encrypts them before sending them to the browser and decrypts them on the way back. With **several containers** every instance must use the **same key**: set §NEXT_SERVER_ACTIONS_ENCRYPTION_KEY§ at build time, otherwise an action posted to a different container fails.
- **Not protected for you:** who the caller is, whether they may touch this record, the shape of the input, and abuse (rate limiting). Those stay your job in every action.

**Limits and gotchas**
- The client currently sends actions **one at a time**; for parallel reads use data fetching, not actions.
- Actions are for **mutations**. Use Route Handlers for webhooks, public APIs and anything non-UI.
- Treat everything an action receives (arguments, form fields, ids) as untrusted input and re-validate it.

**Common mistakes**
- Protecting only the page, not the action.
- Trusting a hidden form field (§userId§) instead of the session.
- Returning the whole database record.
- Forgetting to revalidate, so the UI shows stale data after a successful mutation.

**One-line answer:** a Server Action is a typed POST endpoint with no boilerplate, so authenticate, authorize, validate and minimise the response inside every one.`,
            ["Why does a page-level auth check not protect a Server Action?", "How do you handle validation errors from an action in the UI?", "What is IDOR and how does it relate to actions?", "Can you define a Server Action inside a Client Component?", "Which HTTP method do actions use, and why does that matter?", "How does Next.js stop cross-site (CSRF) calls to an action, and what is allowedOrigins for?", "Why must every container share the same action encryption key?"], ["error-tsx-client-component-retry-reset-global-error", "cache-components-revalidatetag-updatetag-cachetag"]),
          nq(G4, "route-handlers-vs-server-actions", "Route Handlers vs Server Actions: when do you use which?", "Server Actions are for UI mutations called from your own app; Route Handlers (route.ts) are real HTTP endpoints for webhooks, public APIs and other clients.", "MEDIUM", ["Route Handlers", "Server Actions", "API"],
`**Interview answer:** Use a Server Action for mutations triggered from your own UI (forms and buttons), because it needs no hand-written endpoint and returns the updated UI. Use a Route Handler (§route.ts§) when you need a real HTTP endpoint with your own URL, method and response: webhooks, public or mobile APIs, file downloads, streaming and anything other clients call.

**Detailed explanation**

**What each one is**
- **Route Handler:** a §route.ts§ file in the §app§ directory that exports functions named after HTTP methods (§GET§, §POST§, §PUT§, §PATCH§, §DELETE§, §HEAD§, §OPTIONS§). It uses the Web §Request§ and §Response§ APIs (with Next.js §NextRequest§/§NextResponse§ helpers). Other methods return **405**. It is the App Router version of Pages Router API routes.
- **Server Action:** an async §"use server"§ function that your components call; Next.js hides the endpoint and uses POST.

**Side by side**
| | Route Handler | Server Action |
|---|---|---|
| Has its own URL | Yes (§/api/hooks§) | No (an internal action ID) |
| Callable by other clients | Yes (mobile app, other services, webhooks) | Not designed for it |
| HTTP method control | Any supported method | POST only |
| Returns | Any §Response§ (JSON, stream, file, redirect) | Serialized data, or triggers UI update and revalidation |
| Progressive enhancement of forms | Manual | Built in |
| Typical use | Webhooks, public API, downloads, streaming, OAuth callbacks | Form submits, save/delete buttons |
| Security | Authenticate each request yourself | Authenticate inside the action (it is a public POST) |

**How to write a Route Handler**
§§§ts
// app/api/hooks/jwplayer/route.ts
export async function POST(request: Request) {
  const signature = request.headers.get("x-signature");
  if (!isValid(signature, await request.text())) return new Response("Forbidden", { status: 403 });
  await queue.add("sync-asset", payload);        // hand off, answer fast
  return Response.json({ received: true });
}
§§§

**Rules and behaviour**
- A §route.ts§ **cannot sit at the same route segment as a §page.tsx§**; each takes over all HTTP verbs for that path.
- They **do not take part in layouts or client-side navigation**; they are the lowest-level routing primitive.
- **Caching:** not cached by default. Only §GET§ can be cached. With Cache Components a §GET§ handler runs at request time by default and can be prerendered when it uses no runtime data or uncached data; to cache work, put §"use cache"§ in a helper function (not directly in the handler body).
- Special route handlers also exist: §sitemap.ts§, §robots.ts§, §opengraph-image§, §icon§ (PrepHub has §sitemap.ts§ and §robots.ts§).

**How I choose**
1. Is it a form or button in **my own** app? Server Action.
2. Will something **outside** my UI call it (a webhook, a mobile app, a script, a partner)? Route Handler.
3. Do I need a specific status code, header, stream or file? Route Handler.
4. Is there already a **separate backend API**? Then Server Components can call it directly, and often neither is needed (PrepHub keeps its Express API and proxies §/api/*§ with a rewrite).

**In PrepHub:** the web app has almost no Route Handlers; the API is a separate Express app, and the one Server Action is §revalidatePublicSite§. If we accepted the JWPlayer webhook in Next.js, it would be a Route Handler (it needs a stable URL and a signature check).

**Common mistakes**
- Using a Server Action as a public API for other clients.
- Skipping auth in a Route Handler because "only my page calls it".
- Putting a §route.ts§ next to a §page.tsx§ in the same folder.
- Expecting a §POST§ handler to be cached.

**One-line answer:** actions for my own UI mutations, route handlers for URLs other systems call.`,
            ["Can a page.tsx and route.ts live in the same folder?", "How do you cache a GET Route Handler with Cache Components?", "Why is a webhook a Route Handler and not a Server Action?", "What status code is returned for an unsupported method?", "When would you not need either?"], ["server-actions-what-and-how-to-secure", "special-files-app-router"]),
          nq(G4, "proxy-ts-formerly-middleware", "What is proxy.ts (formerly middleware), and what should and should not run in it?", "Code that runs before a request completes, for redirects, rewrites and headers; keep it light and never make it your only security check.", "MEDIUM", ["Proxy", "Middleware", "Security"],
`**Interview answer:** §proxy.ts§ (called middleware before Next.js 16) runs before a request is completed, so it can redirect, rewrite, set headers or respond directly, for the paths you select with a §matcher§. It should do cheap, request-based checks such as an optimistic auth redirect, never slow data fetching or full session handling, and it must not be the only security boundary.

**Detailed explanation**

**What it is**
- A single §proxy.ts§ (or §.js§) file at the project root, or inside §src§ next to §app§. Export a function named §proxy§ (or a default export).
- It receives the incoming request and returns a response: §NextResponse.next()§ (continue, optionally with changed headers), §NextResponse.redirect(...)§, §NextResponse.rewrite(...)§, or a direct response.
- Next.js 16 renamed Middleware to Proxy "to better reflect its purpose"; the functionality is the same.

**Why it exists / where it is useful**
- Redirect visitors without a session cookie **before** any page renders (no flash of protected UI).
- A/B tests and rewrites to other pages; programmatic redirects based on cookies, headers or geography.
- Setting headers for many routes at once (security headers, §Cache-Control§, §X-Robots-Tag§).
- For simple, static redirects prefer the §redirects§ array in §next.config§ first; it is cheaper.

**How it works and the order**
- Runs for requests matched by §export const config = { matcher: [...] }§; otherwise it runs for every request, so **always add a matcher** to avoid paying for static assets.
- Evaluation order (from the config lesson): headers, redirects, **proxy**, §beforeFiles§ rewrites, filesystem routes, §afterFiles§ rewrites, dynamic routes, §fallback§ rewrites.
- §fetch§ options for caching (§cache§, §next.revalidate§, §next.tags§) have **no effect** in Proxy.

**What it should NOT do**
- Slow data fetching or database queries (it sits in front of every matched request).
- Full session management or authorization. It can do **optimistic checks** (does a cookie exist?), but the real check belongs in the data layer, the Server Action or the API, close to the data.
- Anything that assumes it is the only guard: matchers can be misconfigured, and a missed path would be unprotected.

**Real-time example from PrepHub (§src/proxy.ts§)**
§§§ts
export function proxy(request: NextRequest) {
  if (!request.cookies.has("access_token")) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");        // admin pages are personal
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = { matcher: ["/admin/:path*"] };       // only /admin pays the cost
§§§
It only checks that the cookie **exists**: it cannot verify it (the API does that on every call) or renew it (the refresh cookie is restricted to the auth path). So it is a convenience, "no flash of admin UI, no pointless requests", not the security boundary.

**Common mistakes**
- Still calling the file §middleware.ts§ in Next.js 16: the docs call it Proxy now, so use §proxy.ts§ with an exported §proxy§ function.
- Using it to verify JWTs against a database, or to fetch data.
- Forgetting the §matcher§.
- Believing "proxy protects the route, so the action needs no auth check" (a Server Action is still a public POST).

**One-line answer:** proxy is a fast gatekeeper at the front door for redirects, rewrites and headers; the real locks are in the API and the data layer.`,
            ["What does the matcher do, and what happens without one?", "Why can't proxy replace authorization checks in the data layer?", "What changed from middleware to proxy in Next.js 16?", "When should you use the redirects array in next.config instead?", "In what order do headers, redirects, proxy and rewrites run?"], ["server-actions-what-and-how-to-secure", "route-handlers-vs-server-actions"]),
          nq(G4, "nextjs-authentication-sessions-protecting-routes", "How do you handle authentication and protect routes in the Next.js App Router?", "Verify the session close to the data (API or data layer), use proxy only for optimistic redirects, keep tokens in httpOnly cookies, and re-check in Server Actions.", "HARD", ["Authentication", "Security", "App Router"],
`**Interview answer:** I keep the session in httpOnly cookies and verify it where the data is read, in the API or a server-only data layer, on every request, using the proxy only for an optimistic redirect for people with no cookie. I re-check authentication and permissions inside every Server Action and Route Handler, because pages, layouts and the proxy do not protect those entry points.

**Detailed explanation**

**The three layers of protection**
1. **Proxy (optimistic, cheap):** checks that a session cookie exists and redirects to the login page if not. It cannot fully verify or renew a session, and it must not be the only check.
2. **Data layer (authoritative):** the Server Component, the API or a **Data Access Layer** verifies the session and the **permission for this resource** before returning data, and returns a minimal DTO.
3. **Mutations:** every Server Action and Route Handler verifies the caller again, because each is a separate public entry point.

**Where tokens live**
- **httpOnly, Secure, SameSite cookies:** JavaScript cannot read them (limits XSS token theft). PrepHub's API sets them; the browser never sees tokens.
- Not in §localStorage§: any XSS can steal it. CSRF is handled with §SameSite§ cookies, same-origin requests (PrepHub proxies §/api/*§ so the cookies are first-party) and checks on state-changing requests.
- **Short-lived access token + rotating refresh token:** a reused refresh token is treated as theft and the API revokes the session.

**How it works in PrepHub**
- Login: the web app calls the API; the API sets the httpOnly cookies.
- §proxy.ts§ redirects §/admin§ visits without an access cookie to §/login§ (with a validated §?next=§).
- The login page renews a session silently (single-flight refresh) and sends the visitor back.
- **The API refuses every unauthenticated or unauthorized call regardless.** Roles map to permissions in the database; code checks **permissions**, not role names (RBAC).
- Public pages stay cached for everyone. Per-user bits (the edit icon for staff) are rendered by a server component that reads §cookies()§ inside §<Suspense>§ and asks the API; the API decides.

**With Cache Components**
- Reading §cookies()§ or §headers()§ is request-time data, so it must sit inside §<Suspense>§ and is not part of the static shell. Read it low in the tree to keep most of the page static.
- Never read the session inside a §"use cache"§ function: pass what you need as arguments, or the cache would be shared between users.

**Real-time example: protecting a mutation**
§§§ts
"use server";
export async function deleteEntry(id: string) {
  const user = await getSessionUser();                         // verify the session
  if (!user?.permissions.includes("content.delete")) throw new Error("Forbidden");
  const entry = await repo.find(id);
  if (!entry) throw new Error("Not found");                    // and check THIS resource
  await repo.delete(id);
  revalidateTag("content", { expire: 0 });
}
§§§

**Auth libraries:** Auth.js, Clerk, Supabase Auth and others provide sessions, OAuth and helpers. The principles stay the same: server-side verification, httpOnly cookies, least privilege.

**Common mistakes**
- Treating the proxy as the security boundary.
- Checking auth only in the page, not in the action or API.
- Storing tokens in §localStorage§.
- Trusting a client-sent role or user id.
- Returning full user records to the client.
- Reading cookies in a layout without Suspense, making every page dynamic.

**One-line answer:** proxy for convenience, data layer and API for security, and every action re-checks.`,
            ["Why is checking auth in the proxy alone not enough?", "Where do you store tokens, and why?", "How do you protect a Server Action?", "How does reading cookies affect caching with Cache Components?", "What is a Data Access Layer?"], ["proxy-ts-formerly-middleware", "server-actions-what-and-how-to-secure"]),
          nq(G4, "nextjs-page-showing-stale-data-debugging", "My Next.js page shows stale data after an update. How do you find and fix it?", "Name the layer that serves the old data (browser, CDN, server cache, client cache), then fix it with the right tag, profile or dynamic setting.", "HARD", ["Caching", "Debugging", "Revalidation"],
`**Interview answer:** I first ask which version and whether Cache Components is on, then find which layer is serving the old data: the browser or client cache, a CDN or server cache, a §"use cache"§ entry, or the data source. I fix it with the matching tool: a §cacheLife§ that fits the data, §cacheTag§ with §revalidateTag§ or §updateTag§ after the mutation, or making that part dynamic behind §<Suspense>§.

**Detailed explanation**

**Step 0: state the version and config.** Caching defaults changed: in Next.js 15 fetch and GET handlers stopped being cached by default, and in Next.js 16 with §cacheComponents: true§ everything is dynamic unless you opt in with §"use cache"§. An answer from the old "fetch is cached by default" model can be confidently wrong.

**Step 1: reproduce and locate the layer**
| Layer | How to check | Typical fix |
|---|---|---|
| **Browser / client cache** | The URL shows old data until a reload or after some seconds; §x-nextjs-stale-time§ header | Lower the §stale§ value in §cacheLife§; call §router.refresh()§ after a mutation; Server Actions with §revalidate*§ refresh the client cache |
| **CDN / server cache** | §curl -I§: §x-nextjs-cache: HIT/STALE§, §Cache-Control: s-maxage=…§, CDN headers | Purge with §revalidateTag§ / §revalidatePath§; shorten §revalidate§; check the CDN respects the headers |
| **A §"use cache"§ entry** | A §console.log§ **inside** the cached function runs only on a miss; compare tags and keys | Add §cacheTag§ and purge it after the mutation; shorten §cacheLife§ |
| **Prerendered shell (PPR)** | Build report shows §○§ or §◐§ where you expected §ƒ§; value frozen at build time | Move request-time data inside §<Suspense>§; stop calling §Date.now()§ in the shell |
| **The data source or an API cache** | Call the API directly with §curl§ | Fix the source (Redis TTL, a CDN in front of the API) |
| **Multiple instances** | Different servers return different versions | Use a shared cache handler (for example Redis) so purges reach every instance |

**Step 2: fix by cause**
- **After an admin saves:** tag the cached data (§cacheTag("content")§) and call §revalidateTag("content", { expire: 0 })§ in the Server Action (or §updateTag§ for read-your-own-writes). PrepHub does exactly this in §revalidatePublicSite§.
- **Should be live every request:** do not cache it; read it inside §<Suspense>§ (dynamic), or use §connection()§ to defer to request time.
- **Time-based is enough:** tune §cacheLife§ (stale, revalidate, expire) instead of purging.
- **A path changed:** §revalidatePath("/blog")§ marks that path's cache for refresh on the next visit.

**Real-time example (PrepHub):** admins edited an entry but readers still saw the old version for up to 60 seconds. Cause: the page was cached by §cacheLife§ with §revalidate§ = 60 and nothing purged it. Fix: tag the data (§cacheTag("content")§) and call §revalidateTag("content", { expire: 0 })§ after each save, which expires the entry immediately so the next visitor gets fresh content.

**Useful commands**
- §next build§: read the route table and the errors; §next build --debug-prerender§ for a better stack.
- §curl -I§ on a production build: §x-nextjs-prerender§, §x-nextjs-cache§, §x-nextjs-stale-time§, §Cache-Control§.
- A §console.log§ inside the cached function to see misses.

**Common mistakes**
- Clearing the cache by redeploying instead of tagging.
- Forgetting the second argument of §revalidateTag§ in Next.js 16.
- Testing in §next dev§ (nothing is prefetched or fully cached there).
- Calling §revalidateTag§ outside a Server Action or Route Handler.
- Caching per-user data in a shared §"use cache"§ entry.

**One-line answer:** find the layer, then use tags for on-demand purges, §cacheLife§ for time, and Suspense for live data.`,
            ["Why does updateTag exist when revalidateTag does?", "How do you tell a CDN hit from a server cache hit?", "Why can a page be stale only in production?", "What changes with several containers?", "What does stale vs revalidate vs expire mean in cacheLife?"], ["cache-components-debugging", "cache-components-revalidatetag-updatetag-cachetag", "ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how"]),
          nq(G1, "how-caching-works-internally-nextjs-16", "How does caching work internally in Next.js 16 with Cache Components?", "A keyed, tagged result store per server instance, a prerendered static shell, and a browser stale window, driven by cacheLife and tags.", "HARD", ["Caching", "Cache Components", "Internals"],
`**Interview answer:** With Cache Components, Next.js is dynamic by default and caches only what you mark with §"use cache"§: the function's serialized result is stored in a cache handler (an in-memory LRU of 50 MB per server instance by default), keyed by the build, the function and its arguments, and kept fresh by §cacheLife§ timers and §cacheTag§ purges. At build time those results go into a prerendered static shell served from the server or a CDN, and in the browser the result is kept for the §stale§ window by the client router.

**Detailed explanation**

**1. The big idea**
- Before Next.js 16 caching was automatic and implicit (four layers you had to know). With §cacheComponents: true§ it is **explicit and local**: nothing is cached unless you opt in with §"use cache"§, and a route becomes a **static shell** (everything known at build time) with **holes** for request-time work that stream in behind §<Suspense>§.
- So there are really three kinds of content in one page: **static** (pure computation, module imports), **cached** (§"use cache"§), and **dynamic** (cookies, headers, uncached data, behind Suspense).

**2. The places where cached content lives**
| Layer | What is stored | Where | Lifetime and control |
|---|---|---|---|
| **Cache handler** (§"use cache"§ entries) | The serialized result of the function (an RSC payload stream) plus its tags and timing | **In-memory LRU of each server instance** by default; a durable shared store with §use cache: remote§ and §cacheHandlers§ (Redis, KV) | §cacheLife§ (stale, revalidate, expire) and tags. Size cap: §cacheMaxMemorySize§ (50 MB default) |
| **Prerendered shell** | HTML plus an RSC payload for the static shell, and the concrete page after an ISR upgrade | Disk when self-hosting, or the platform's durable storage behind a **CDN** | Rebuilt on revalidation; a new deploy starts fresh |
| **Browser (client router cache)** | The RSC payload for a navigation or prefetch | **Browser memory** | The §stale§ time, with a **minimum of 30 seconds**; the server tells the client with the §x-nextjs-stale-time§ header |
| **Per-request memo** | §React.cache§ results | The current render only | One render; isolated from §"use cache"§ (you cannot pass data into a cached scope through it) |

**3. How a §"use cache"§ entry works**
- **Cache key:** the **build ID** (or deployment ID), the function's identity, and its **serialized inputs**: arguments **plus any variables captured from the outer scope**. Different inputs, different entries. Because the build is part of the key, **a new deploy never reads old entries**, not even from a durable remote store.
- **Filling:** the first call with a key runs the function body and stores the output. Later calls, in the same render or in later requests, reuse it while it is fresh. **Errors are not cached.** A read that arrives while the same key is still being stored **waits for that store to finish** (the default handler tracks pending writes).
- **Serialization:** arguments and return values must be serializable (primitives, plain objects, arrays, dates, maps, sets; JSX can be returned; class instances and functions cannot be passed except as pass-through). The result is stored as a stream of RSC payload.
- **Constraints:** a cached scope cannot read §cookies()§, §headers()§ or §searchParams§ (read them outside and pass values as arguments). Draft Mode makes everything re-run and nothing is saved.

**4. Time: §cacheLife§**
- **stale** (client): how long the **browser** may reuse it without asking. **revalidate** (server): after this, the content is considered old and is refreshed. **expire**: after this with no traffic the entry is dropped and the next request recomputes.
- Presets (seconds): §seconds§ stale 30, revalidate 1, expire 60. §minutes§ 300, 60, 3600. §hours§ 300, 3600, 86400. §days§ 300, 86400, 604800. §weeks§ 300, 604800, 2592000. §max§ 300, 2592000, 31536000. With no §cacheLife§ the §default§ profile applies: stale 5 minutes, revalidate 15 minutes, expire never.
- **Prerender rule:** an entry with §revalidate: 0§ or §expire§ under 5 minutes, or §stale§ under 30 seconds, is **excluded from the static shell** and becomes a dynamic hole at request time. Only §seconds§ among the presets falls under this.
- **A detail of the default in-memory handler:** its source says in-memory caches should not use stale-while-revalidate (an entry may be evicted before it is useful), so in **production** an entry **past its revalidate time is treated as missing and recomputed**. The stale-while-revalidate behaviour you see (old page once, then new) is at the **prerendered page** level.

**5. On-demand: tags**
- §cacheTag("content")§ attaches a label to the entry. The server keeps, per tag, a **stale timestamp and an expired timestamp**.
- On every read the handler compares the entry's creation time with its tags: a tag **expired** after the entry was created means the entry is treated as **missing**; a tag **stale** means the entry is served but a refresh is forced (stale-while-revalidate).
- §revalidateTag(tag, profile)§ sets the tag stale now and expired after the profile's expire time (§{ expire: 0 }§ means expired immediately). §updateTag(tag)§ (Server Actions only) expires it immediately so the **next read waits for fresh data**.
- In the default handler those tag timestamps live **in the server process's memory**, so a purge on one instance does not reach another: with several instances you need a shared cache handler.

**6. A request, step by step**
§§§text
BUILD   render the tree. static parts + use-cache results (long enough lifetime) → static shell (HTML + RSC payload).
        <Suspense> fallbacks go into the shell; request-time parts are holes.
REQUEST browser asks for /page
        1. shell served from the CDN or the server instantly (bots get a full dynamic render instead)
        2. holes render now: use-cache scopes → handler get(key): HIT (fresh, tags ok) → reuse; MISS/expired → run function, set(key)
        3. uncached/dynamic parts run (cookies, headers, fetch) and stream in behind their fallbacks
CLICK   <Link> navigation: fetches the RSC payload, kept in browser memory for the stale window (min 30 s)
SAVE    admin saves → Server Action → revalidateTag("content", { expire: 0 }) → tag expired → next read recomputes
DEPLOY  new build ID → every old entry unreachable
§§§

**7. Before Cache Components (for comparison)**
Four implicit layers: **request memoization** (same §fetch§ in one render), the **Data Cache** (§fetch§ results, persistent), the **Full Route Cache** (rendered pages) and the **Router Cache** (browser). Version 15 stopped caching §fetch§ by default; 16 replaces it with the explicit model above.

**8. Memory and operations**
- The default store is an LRU counted in bytes (entry size plus key length) up to §cacheMaxMemorySize§. §0§ disables both in-memory caches (the prerender cache and the §"use cache"§ handler). Your own §cacheHandlers§ entry manages its own memory.
- **Per instance:** on ECS each task has its own cache and tag state. Cold start means empty cache. Serverless instances are ephemeral, so runtime entries rarely survive.
- Known issues to remember: 16.3.0 to 16.3.4 leaked about 2 MB per request (fixed in 16.3.5, see the Next.js Issues section), and small entries can pin Buffer pool slabs so memory exceeds the cap (open issue).
- **Debug:** §NEXT_PRIVATE_DEBUG_CACHE=1§ logs get, set and tag updates; §curl -I§ shows §x-nextjs-cache§, §x-nextjs-prerender§, §x-nextjs-stale-time§, §Cache-Control§; a §console.log§ inside the cached function runs only on a miss; §next build§ shows §○§ §◐§ §ƒ§.

**9. In PrepHub**
§cachedPublicGet§ (§"use cache"§ + §cacheLife§ + §cacheTag("content")§) holds the API reads; public pages come back with §s-maxage=60, stale-while-revalidate=3540§ and §x-nextjs-stale-time: 30§; the admin Server Action §revalidatePublicSite§ expires the §content§ and §settings§ tags immediately; request-time parts (search, the edit icon) sit behind Suspense.

**Common mistakes**
- Thinking caching is automatic: in Next.js 16 with the flag it is opt-in.
- Forgetting captured variables are part of the key (a large object captured makes keys huge and unique).
- Reading §cookies()§ inside a cached function.
- Expecting a purge to reach every instance, or entries to survive a deploy.
- Using a very short §cacheLife§ and wondering why the data is not in the static shell.
- Judging memory by RSS instead of heap after a forced GC.

**One-line answer:** §"use cache"§ turns a function's result into a keyed, tagged entry in a per-instance LRU, the build turns the rest into a static shell, and §cacheLife§, tags and the client §stale§ window decide how long each copy lives.`,
            ["What exactly is in a cache key, and why does a deploy empty the cache?", "What is the difference between stale, revalidate and expire in cacheLife?", "Why does a revalidateTag purge not reach all ECS tasks, and how do you fix it?", "Which entries are excluded from the static shell, and why?", "Where does the browser keep cached content, and for how long?"], ["cache-components-use-cache-directive", "cache-components-cache-life", "cache-components-revalidatetag-updatetag-cachetag", "memory-growth-use-cache-16-3-0-to-16-3-4"]),
          nq(G1, "what-is-nextjs-what-it-adds-on-top-of-react", "What is Next.js and what does it add on top of React?", "A full-stack React framework: routing, rendering modes, server data, caching, optimisation and deployment around React's UI components.", "EASY", ["Next.js", "React", "App Router"],
`**Interview answer:** Next.js is a full-stack React framework that adds everything React leaves out: file-based routing, server rendering and static generation, data fetching on the server, caching, API endpoints, image, font and metadata optimisation, and a build and deployment toolchain. React builds the UI components; Next.js decides where and when they run (server or browser), how pages are routed, and how the app is built, cached and served.

**Detailed explanation**

**What React alone gives you**
- A **UI library**: components, JSX, state and hooks, and a renderer. By default it renders in the browser (client-side rendering): the server sends an almost empty HTML page plus JavaScript, and the browser builds the UI.
- It does **not** decide how to route between pages, how to bundle the code, how to fetch data on the server, how to cache, or how to deploy. You assemble those with other libraries (React Router, Vite or webpack, a data library, a server).

**What Next.js adds on top**
| Area | What Next.js provides |
|---|---|
| **Routing** | File-system routing (the §app/§ folder), nested layouts, dynamic routes (§[slug]§), route groups, parallel and intercepting routes, loading, error and not-found files |
| **Rendering** | Server Components by default, plus SSR, SSG, ISR, CSR and partial prerendering (a static shell with streamed dynamic parts), streaming with Suspense |
| **Data fetching** | Fetch directly in async Server Components, close to the database or API, with secrets kept on the server |
| **Mutations** | Server Actions (typed server functions called from forms and buttons) |
| **Caching** | §"use cache"§, §cacheLife§, tags and revalidation, plus the CDN-friendly static shell and the browser router cache |
| **APIs and requests** | Route Handlers (§route.ts§), §proxy.ts§ (formerly middleware) for redirects, rewrites and headers |
| **Performance** | §next/image§, §next/font§, §next/script§, automatic code splitting, prefetching of links, bundle optimisation (Turbopack) |
| **SEO** | Metadata API, §sitemap.ts§, §robots.ts§, Open Graph images, server-rendered HTML that crawlers can read |
| **Tooling and deployment** | Dev server with fast refresh, TypeScript support, environment variables, §next build§ and §next start§, standalone output for Docker, Vercel and other hosts |

**Why use it (the reasons you give in an interview)**
- **Better first load and SEO:** pages arrive as real HTML, not an empty shell.
- **Less JavaScript sent to the browser:** Server Components keep code and dependencies on the server.
- **One codebase for the front end and the backend-for-frontend:** pages, server logic and small APIs together.
- **Sensible defaults:** routing, bundling, code splitting and image optimisation work without configuration.
- **Choice per page:** static where possible, dynamic where needed.

**Where it fits (and where it doesn't)**
- **Good for:** content sites, e-commerce, dashboards, SaaS apps, marketing sites, anything where SEO, speed or server-side logic matters. PrepHub is a content site with an admin area, so it uses Server Components for reading pages and Client Components for the admin.
- **Less suitable for:** a tiny widget or a purely client-side tool behind a login where a plain React app (Vite) is simpler; apps that cannot run a Node server or an edge runtime (a fully static export is still possible).

**How it works in one picture**
§§§text
Browser request → Next.js server (or a CDN holding the static shell)
   → renders Server Components → HTML + RSC payload sent
   → browser shows the HTML, loads only the Client Component JavaScript, hydrates
   → later <Link> clicks fetch only the RSC payload and swap the changed part
§§§

**Real-time example (PrepHub)**
A visitor opens a topic page. The Server Component fetches the entry from the API using a cached function, the HTML arrives already filled with content (good for SEO and speed), the browser downloads JavaScript only for the small interactive parts (search box, theme toggle), and clicking another entry fetches just the changed part while the layout and side panel stay mounted. With plain React you would write the router, the server rendering, the caching and the build setup yourself.

**Common mistakes and misconceptions**
- "Next.js replaces React": it is built on React and uses it for all components.
- "Next.js is only for static sites": it supports static, dynamic and mixed rendering.
- "Everything runs on the server": Client Components still run in the browser (and once on the server for the first HTML).
- Putting §"use client"§ everywhere and losing the benefits.
- "It only works on Vercel": it can be self-hosted (Node server, Docker, standalone output) or deployed to other platforms, though some features depend on the platform.

**One-line answer:** React builds the UI; Next.js is the framework around it that handles routing, rendering, data, caching, optimisation and deployment.`,
            ["What is the difference between a library and a framework, and which is React?", "Why is a Server Component better than fetching in useEffect for first load?", "When would you choose plain React with Vite instead of Next.js?", "Can you deploy Next.js without Vercel?", "What does Next.js do that a plain React SPA cannot do for SEO?"], ["app-router-vs-pages-router", "server-vs-client-components-when-to-use", "ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how"]),
          nq(G2, "layout-vs-template-nextjs", "What is the difference between layout.tsx and template.tsx in Next.js?", "A layout persists and keeps state; a template gets a fresh instance when the segment below it changes, resetting state, effects and DOM.", "MEDIUM", ["Layout", "Template", "Special files", "App Router"],
`**Interview answer:** A layout wraps its pages and **persists** across navigation, so its state, scroll position and effects are kept; a template also wraps its children, but it gets a **new instance** whenever the segment directly below it changes, so its state resets, its effects run again and its DOM is recreated. I use a layout by default and a template only when each navigation should start fresh (reset a form, re-run an effect, replay an animation).

**Detailed explanation**

**What each one is**
- **§layout.tsx§:** a shared frame (header, sidebar) around a segment and everything nested under it. It receives §children§ (and any parallel-route slots). Moving between sibling pages does **not** re-render it or reset it.
- **§template.tsx§:** looks identical in code (a default export that accepts §children§) and wraps its children the same way, but Next.js gives it a **unique key for its own segment level**. When that key changes, React treats it as a different component and **remounts** it.

**Side by side**
| | Layout | Template |
|---|---|---|
| Persists across navigation | **Yes** | **No** (new instance when its child segment changes) |
| State (§useState§) | Kept | **Reset** |
| §useEffect§ | Runs once, not again on navigation | **Runs again** after each remount |
| DOM | Kept | **Recreated** |
| Suspense fallback inside it | Shows only on first load | **Shows on every navigation** |
| Typical use | Header, sidebar, providers, anything that should stay | Enter animations, per-page effects (page-view logging), resetting forms and inputs |
| Server or Client | Server Component by default | Server Component by default |
| Can read §searchParams§ | No | Not the point: search params never remount a template |

**Where they sit in the nesting order** (outer to inner): §layout§ → §template§ → §error§ → §loading§ → §not-found§ → §page§. A template wraps the error, loading, not-found and page files, but **not** the layout of its own segment. Memory aid: **L T E L N P**.

**How the remount rule works**
- A template is keyed by **the segment one level below it** (including dynamic params). It remounts when **that** segment changes.
- **Deeper navigation does not remount a higher template.** A root template remounts when the first segment changes (§/about§ to §/blog§), not when you move between §/blog/a§ and §/blog/b§; a template inside §blog/§ remounts for those.
- **Search params never remount a template.**

**Measured in PrepHub's live demos** (production build)
- **Layout version** (a counter in a layout with two tabs): clicked 3 times on Tab A, opened Tab B: still 3; the same instance number and created time.
- **Template version:** clicked 3 times on Tab A, opened Tab B for the first time: **0**, with a new instance and time. Clicked twice, went back to Tab A: **3 again with the original instance**.
- **Nested templates:** moving from §nested/a§ to §nested/b§ reset the level-2 template but the level-1 template **kept its count**.

**Important with Cache Components**
With §cacheComponents: true§ Next.js keeps up to **3 visited routes hidden** in the page (React Activity) and restores them when you return, so a template resets state only the **first** time you visit a route; on a revisit you can get the old state back (effects run again). Do not rely on a template remount for correctness: if you need a guaranteed reset, change a §key§ yourself (for example key a component on §usePathname()§). With the flag off, going back resets the template again.

**Real-time examples**
- **Layout:** PrepHub's section layout holds the side panel of entries; it stays mounted while you move between entries (no flash, scroll kept), and a client component highlights the current entry with §useSelectedLayoutSegment()§.
- **Template:** PrepHub's §[entry]/template.tsx§ gives each entry a fresh instance, so state and effects inside reset when the entry changes. Other good uses: a feedback widget that must clear per page, a "page viewed" effect, a CSS enter animation that replays.
§§§tsx
// app/dashboard/layout.tsx : persists, keeps its state
export default function Layout({ children }: { children: React.ReactNode }) {
  return <><Sidebar />{children}</>;
}

// app/dashboard/template.tsx : fresh on each navigation
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-in">{children}</div>;
}
§§§

**In my own words (to remember it):** layout and template both wrap the page content. The difference shows on navigation: a layout persists, so its state and DOM (input text, inner scroll positions) are kept and its effects do not run again. A template remounts when the segment below it changes: it becomes a new instance, so its state resets, its effects run again and its DOM is recreated. I use a layout by default and a template when I want a fresh start.

**Common slips to avoid:** say **remount**, not "re-render" (a re-render keeps state); a template does not reset on every navigation (only when the segment below it changes); page-level scroll is handled by the router, not by layout or template; and with Cache Components a revisited route can get its old state back.

**Why you might see no difference** (common debugging question)
- The template only renders §{children}§ and holds no state or effect.
- The counter is not a Client Component (no §"use client"§).
- You navigated within a deeper segment, where the template above does not change.
- Only the search params changed.
- The file is not named §template.tsx§ (a §template.txt§ is ignored).

**Common mistakes**
- Using a template "just in case": it throws away state and costs re-renders; prefer a layout.
- Putting per-page effects in a layout and wondering why they run once.
- Expecting the layout to re-render on navigation, or to read §searchParams§.
- Assuming a template always resets state, even with Cache Components on.

**One-line answer:** a layout persists and keeps state; a template remounts when the segment below it changes, giving a fresh start, but with Cache Components a revisited route may get its old state back.`,
            ["Which one keeps its state when you move between sibling pages?", "When does a template remount, and does a deeper navigation remount it?", "In what order do layout, template, error, loading, not-found and page nest?", "Why can a Suspense fallback in a template show on every navigation but not in a layout?", "What changes about templates when cacheComponents is on?"], ["layout-children-prop-how-passed", "app-router-vs-pages-router", "error-tsx-client-component-retry-reset-global-error"]),
          nq(G3, "isr-incremental-static-regeneration-nextjs-16", "What is Incremental Static Regeneration (ISR), and how does it work in Next.js 16?", "A cached static page with an expiry rule: serve the old copy, rebuild in the background, serve the new copy next, one page at a time.", "HARD", ["ISR", "Caching", "Rendering", "generateStaticParams"],
`**Interview answer:** Incremental Static Regeneration (ISR) serves a pre-built static page from a cache and refreshes it in the background after a time you set or when you purge it, so you get static speed without a full rebuild. The first visitor after the page expires still gets the old version instantly while the new one is built, and only that one page is regenerated, not the whole site.

**Detailed explanation**

**Why ISR exists**
- **SSG** is the fastest but frozen until the next build, and a site with thousands of pages cannot rebuild everything for one edit.
- **SSR** is always fresh but does work on every request.
- **ISR** keeps the speed of static pages and the freshness of server rendering, and handles huge sites because pages are built on demand and refreshed one by one.

**What you get from it** (official guide)
- Update static content without rebuilding the site.
- Lower server load, because most requests are served from a prerendered page.
- Proper §cache-control§ headers added automatically (§s-maxage§ plus §stale-while-revalidate§).
- Many pages without long §next build§ times.

**How it works: classic ISR (without Cache Components)**
§§§tsx
// app/blog/[id]/page.tsx
export const revalidate = 60;                       // seconds
export async function generateStaticParams() {      // pages built at next build
  const posts = await fetch("https://api.example.com/posts").then((r) => r.json());
  return posts.map((post) => ({ id: String(post.id) }));
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await fetch("https://api.example.com/posts/" + id).then((r) => r.json());
  return <main><h1>{post.title}</h1></main>;
}
§§§
1. §generateStaticParams§ lists the posts to prerender, and §next build§ builds a page for each.
2. Every request to those pages is a cached, instant response.
3. After 60 seconds the **next request still gets the cached, now stale, page**.
4. That request triggers a **background regeneration**; the cache is invalidated and a new version starts building.
5. When it finishes successfully, the next request gets the **new page**, which is cached again. (If regeneration fails, the old page keeps being served.)
6. A page not in the list (for example §/blog/26§) is **generated on demand** if it exists (§dynamicParams§ default), or 404s if it does not.
- **On-demand:** §revalidatePath("/blog")§ invalidates a path and §revalidateTag("posts")§ invalidates tagged data, from a Server Action or Route Handler. Regeneration happens on the **next request**, not immediately.

**How it works: ISR with Cache Components (Next.js 16)**
The route options (§revalidate§, §dynamicParams§) are rejected with §cacheComponents: true§. ISR becomes a combination of tools:
| Classic | With Cache Components |
|---|---|
| §export const revalidate = 60§ | §"use cache"§ + §cacheLife§ (§revalidate§ is the timer) |
| §getStaticPaths§ / §generateStaticParams§ | §generateStaticParams§ (must return at least one result) |
| §fallback: true§ / §dynamicParams§ | **Default behaviour**: a visitor gets a Suspense fallback instantly and the content streams in; reject unknown values with §notFound()§ |
| §revalidatePath§ / §revalidateTag§ | §cacheTag§ + §revalidateTag§ / §updateTag§ |
- **Build time:** Next.js prerenders the layouts and pages for the params you list, plus one render where §await params§ suspends. That second render is the **App Shell**: the generic part that does not depend on the URL.
- **Listed params** (§/tops/tee§) are served as **fully static pages**.
- **Unlisted params** are served the **App Shell instantly**, with the param-specific parts streaming in. After the first visit Next.js **renders the URL in the background with the known params** and caches it, so the **next visitor gets the upgraded page**. A **prefetch counts as the first visit**: a §<Link>§ to an unlisted URL entering the viewport starts the upgrade before the click.
- **What the upgrade produces:** a fully static page if all data is cached; otherwise a **cached page with Suspense fallbacks** for the uncached or request-time parts, which stream at request time.
- **Params resolve in route order**; a value not returned by §generateStaticParams§ stops deeper params from upgrading.
- **Requirements:** enable §cacheComponents§ and §partialPrefetching§ (§cacheComponents§ produces the App Shell; partial prefetching upgrades it once params are known). Serving the App Shell for unlisted params arrived in Next.js **16.3**; earlier versions wait for a full server render.
- **Keep reads inside Suspense:** do not §await props.params§ at the top of a layout; pass the promise down and await it inside a §<Suspense>§ boundary so unknown params can still produce a shell.

**The time-based timeline (§revalidate§ = 60 s)**
§§§text
t=0     page built / first generated and cached
t=30s   visitor A: cached page, instant
t=70s   visitor B: gets the OLD page instantly and triggers a background rebuild
t=71s   rebuild done, cache replaced
t=80s   visitor C: gets the NEW page
§§§
**Nuance:** this stale-while-revalidate behaviour is at the **prerendered page** level. The default **in-memory** handler for runtime §"use cache"§ entries (its source says in-memory caches should not use stale-while-revalidate) treats an entry **past its revalidate time as missing** in production and recomputes it.

**Where the cached pages live**
- By default on the **disk and memory of each Next.js server instance** (self-hosting), or in the platform's durable storage behind a CDN. Each ECS task has its own copy, so a purge on one task does not reach the others: use a shared §cacheHandler§ / §cacheHandlers§ (for example Redis) with distributed tag coordination.
- Cached output is tied to the **build ID**; a new deploy starts fresh.

**Choosing what to prerender**
Every prerendered page costs build time and storage, and many pages are never visited before the next deploy. Prerender the **popular or predictable** URLs with §generateStaticParams§ and let the rest generate on first visit.

**Real-time example (PrepHub)**
- §generateStaticParams§ for the topic pages returns the real slugs from the API (it must return at least one result).
- §cachedPublicGet§ (§"use cache"§ + §cacheLife§ about 60 s + §cacheTag("content")§) holds the data, so public pages behave like ISR: static speed, refreshed after about a minute, and the responses carry §s-maxage=60, stale-while-revalidate=3540§.
- When an admin saves, the Server Action §revalidatePublicSite§ calls §revalidateTag("content", { expire: 0 })§, so readers do not wait for the timer.
- Request-time parts (search, the staff edit icon) sit behind Suspense and are not cached.

**Trade-offs**
- **Pros:** static speed and SEO, low server cost, scales to many pages, controlled freshness.
- **Cons:** visitors can see data up to a revalidation period old, per-instance caches need a shared handler when scaled, and a very short timer defeats the purpose (the guide recommends a high revalidation time such as 1 hour with on-demand purges for precision, and dynamic rendering for real-time data).

**When not to use it:** per-user content (it would be cached for everyone), data that must be exact at every moment, and routes behind a login.

**Common mistakes**
- Thinking ISR rebuilds the whole site (only expired pages), or that the page regenerates the moment the time is up (the first request after expiry triggers it and gets the old page).
- Using §export const revalidate§ with Cache Components (it is rejected).
- Awaiting §params§ at the top of a layout, which blocks the App Shell.
- Forgetting that §revalidatePath§ regenerates on the next request, not instantly.
- Expecting a purge to reach every ECS task.

**One-line answer:** ISR is a cached static page with an expiry rule: serve the old copy, rebuild in the background, serve the new copy next, one page at a time.`,
            ["What does the first visitor after expiry see, and who triggers the rebuild?", "How do you do ISR when cacheComponents is on, since revalidate is rejected?", "What is the App Shell and how is it used for URLs not in generateStaticParams?", "Why must you pass the params promise down instead of awaiting it in the layout?", "How do you purge an ISR page on demand, and when does it regenerate?"], ["ssr-vs-ssg-vs-isr-vs-csr-what-why-where-how", "cache-components-generate-static-params-required", "how-caching-works-internally-nextjs-16", "cache-components-cache-life"]),
          nq(G3, "partial-prerendering-static-shell-what-problem", "What is Partial Prerendering (PPR) and the static shell, and what problem does it solve?", "A route is split into a prerendered static shell served instantly and request-time holes streamed in behind Suspense.", "HARD", ["PPR", "Static Shell", "Cache Components", "Streaming"],
`**Interview answer:** Partial Prerendering (PPR) renders a route as a **static shell** at build time, containing everything that can be known ahead of time plus the Suspense fallbacks, and streams the request-time parts into it per request. It solves the old all-or-nothing choice where a single dynamic read (cookies, headers, uncached data) made the whole page dynamic and slow to start: now the user gets the static part instantly and only the dynamic holes wait.

**Detailed explanation**

**The problem before PPR**
- A route was either **static** (fast, but the same for everyone) or **dynamic** (personal or fresh, but nothing is sent until the server finishes everything).
- **One dynamic read made the whole route dynamic.** Reading §cookies()§ for a small "Hello, name" badge forced the entire page, including the header, footer and article text that never change, to wait for the server.
- Result: slow first byte and a blank or old screen, even though 90% of the page was static.

**What PPR does**
At build time Next.js renders the component tree and sorts every part:
| Part | What happens |
|---|---|
| Pure computation, module imports, synchronous work | Included in the static shell automatically |
| §"use cache"§ results (with a long enough lifetime) | Included in the static shell |
| §<Suspense>§ around request-time or uncached work | Only the **fallback** goes into the shell; the content is a **hole** |
| Request data (§cookies§, §headers§, §searchParams§, dynamic §params§) and uncached data | Must sit inside Suspense; they run at request time |
- The shell is stored as **HTML** plus an **RSC payload**, together with an opaque **postponed state** that records where each hole is and how to resume rendering it.
- At request time the server (or a CDN) sends the shell **immediately**, then **resumes** rendering just the holes and streams them in; React hydrates each deferred boundary as it arrives. The user sees the page at once and the dynamic parts pop in.
- It is the same idea as streaming, but the first chunk is **precomputed**, so it can come from a CDN without touching your server.

**How you use it in Next.js 16**
PPR is what §cacheComponents: true§ turns on (the old experimental §ppr§ flag was replaced). You write ordinary code:
§§§tsx
export default function Page() {
  return (
    <>
      <Header />                              {/* static: in the shell */}
      <BlogPosts />                           {/* "use cache": in the shell */}
      <Suspense fallback={<p>Loading…</p>}>
        <UserPreferences />                   {/* reads cookies(): a hole, streams in */}
      </Suspense>
    </>
  );
}
§§§
The deeper your async work sits in the tree, the more of the page lands in the shell. Instead of awaiting §params§ in a layout, pass the promise down and await it inside a Suspense boundary.

**Where it is served from**
- **Origin only** (default with §next start§): the server reads the shell from its cache, sends it, then renders and streams the holes.
- **CDN shell plus origin compute:** the CDN serves the cached shell at edge latency and sends a resume request (a POST with the postponed state) to the origin, which renders only the holes. First byte drops to edge latency.
- The shell and its postponed state must be stored and updated **together**, and are regenerated together on revalidation.

**Measured**
- **Lab (a page with 1.5 s of server work, median of 6):** with Cache Components on, first byte **3 ms** (the shell) and total 1511 ms; with the flag off, first byte **1509 ms** and total 1509 ms. **The total time is the same; what changes is how soon the user sees something.**
- **PrepHub:** pages that read §searchParams§ or §params§ moved from §ƒ§ (dynamic) to §◐§ (partial prerender), and first byte dropped from about 6 to 12 ms to about 2 to 3 ms (local, fast API).

**How to see it**
- §next build§ shows §◐ Partial Prerender§ for such routes (§○§ fully static, §ƒ§ fully dynamic, §●§ prebuilt from §generateStaticParams§).
- §curl -I§ on a production build shows §x-nextjs-prerender§ when the shell was used.
- The dev overlay shows "blocking route" insights when request data is read outside Suspense.

**Trade-offs and gotchas**
- **HTTP status:** the status line goes out with the shell, so a §notFound()§ inside a streamed hole can still return **200** (PrepHub saw this for unknown slugs). Check not-found conditions before streaming where the status matters.
- **Layout shift:** make fallbacks the same size as the content.
- **Short cache lifetimes** (§revalidate: 0§, §expire§ under 5 minutes, §stale§ under 30 s) are excluded from the shell and become holes.
- **Bots and crawlers** get a full dynamic render instead of the shell, so the document is complete; make sure shell-only inputs also work at request time.
- **Random values and timestamps** must be deferred with §connection()§ plus Suspense, or cached.
- A slow hole still takes as long as it takes; PPR hides the wait, it does not remove it.

**When not to bother:** a fully static page (nothing to stream) or a fully per-user page behind a login where the shell has little value.

**In my own words (to remember it):** partial prerendering means a page is split into a static part and dynamic parts. The static part is prerendered at build time, together with the Suspense fallbacks, and is sent to the browser immediately. The dynamic parts render when the user requests the page and stream in, replacing the fallbacks. Before this, a route was either fully static or fully dynamic, so one dynamic line made the whole page dynamic, rendered on every request and slow to start. Now the user sees the static part instantly, though the dynamic part still takes as long as it takes.

**Precision points:** the fallback is part of the static shell (it is prerendered, then replaced); the shell is also regenerated on revalidation, not only at build; cached results with a long enough lifetime are in the shell too; on a client navigation the shell can come from the prefetch and show at once; and a Suspense boundary is required around request-time work.

**Common mistakes**
- Thinking PPR makes the dynamic part faster (it only makes the static part instant).
- Reading §cookies()§ at the top of a layout, which pushes the whole route into a hole.
- Forgetting the Suspense boundary (the build fails with a blocking-route error).
- Expecting the status code to change after streaming started.

**One-line answer:** PPR splits a page into a prerendered static shell served instantly and request-time holes streamed in behind Suspense, so one dynamic read no longer makes the whole page slow.`,
            ["What exactly is in the static shell?", "What does a Suspense boundary have to do with where the shell ends?", "Why can notFound() inside a streamed part still return status 200?", "How does a CDN serve the shell and still get the dynamic parts?", "Which cacheLife values are excluded from the shell?"], ["prerendering-vs-dynamic-rendering-cache-components", "cache-components-why-suspense-required", "streaming-vs-blocking-navigation-slow-network", "how-caching-works-internally-nextjs-16"]),
          nq(G3, "static-vs-dynamic-rendering-what-makes-route-dynamic", "Static vs dynamic rendering: what makes a route dynamic in Next.js?", "Request data, uncached data and random or time values make a part dynamic; in Next.js 16 only that part becomes a request-time hole behind Suspense.", "MEDIUM", ["Static Rendering", "Dynamic Rendering", "Cache Components", "Rendering"],
`**Interview answer:** A route is static when everything it renders is known at build time and can be reused for every visitor, and dynamic when something in it needs the actual request or fresh data: request data (§cookies()§, §headers()§, §searchParams§, params not known at build), uncached data (a database query or §fetch§ not wrapped in §"use cache"§), or non-deterministic values (§Math.random()§, §Date.now()§). In Next.js 16 with Cache Components that no longer makes the whole route dynamic: only that part becomes a hole behind §<Suspense>§ while the rest stays in the static shell.

**Detailed explanation**

**Static vs dynamic rendering**
- **Static (prerendering):** the page is rendered at build time (or on revalidation), stored as HTML plus an RSC payload, and served to everyone from a cache or CDN. Fast and cheap. In the build report: §○§ (static), §●§ (prebuilt from §generateStaticParams§).
- **Dynamic rendering:** the page (or part of it) is rendered **when the request arrives**, because the output depends on the request or must be fresh. In the build report: §ƒ§, or a streamed hole inside a §◐§ route.

**What makes something dynamic (Next.js 16, Cache Components on)**
Everything is dynamic by default unless you cache it; these are the triggers:
| Trigger | Why it cannot be prerendered |
|---|---|
| **Runtime APIs:** §cookies()§, §headers()§, §draftMode()§, §connection()§ | They need the incoming request |
| **§searchParams§** | The query string is only known per request |
| **Dynamic §params§** not returned by §generateStaticParams§ | The value is unknown at build time |
| **Uncached data:** a database query, a §fetch§ to an API, an async file read, not inside §"use cache"§ | The result may change and must not be frozen into the build |
| **Non-deterministic values:** §Math.random()§, §Date.now()§, §crypto.randomUUID()§ | They would freeze one value into the shell |
| **Request properties in a Route Handler:** §request.url§, §request.headers§, §request.cookies§, the body | They come from the request |
| **Short cache lifetimes:** §revalidate: 0§, §expire§ under 5 minutes, §stale§ under 30 seconds | Too short to be stored in the shell, so they become holes |
Things that stay static: module imports, pure computations, synchronous work, and §"use cache"§ results with a long enough lifetime.

**What changed in Next.js 16 (the key interview point)**
- **Before (classic model):** one dynamic trigger, such as reading §cookies()§, made the **whole route** dynamic: everything was rendered on every request. You also used route options: §export const dynamic = "force-dynamic"§ (always dynamic), §revalidate = 0§, §fetch(url, { cache: "no-store" })§, and §"force-static"§ / §"error"§ the other way.
- **Now (Cache Components):** the route is a **static shell with holes**. A dynamic trigger must sit inside a §<Suspense>§ boundary; the fallback is in the shell and only that part renders per request. Reading request data **outside** Suspense produces a **"blocking route"** error at build (fix: stream it, cache it, or opt out with §export const instant = false§). The old route options §dynamic§, §revalidate§, §dynamicParams§ and §fetchCache§ are rejected.

**How to check which one you have**
- §next build§ route table: §○§ §◐§ §ƒ§ §●§.
- Reload and watch for a value that changes (a time inside the part) versus one frozen at build.
- §curl -I§ on a production build: §x-nextjs-prerender§ and §Cache-Control§ headers.
- The dev overlay and build errors name the route and the component that triggered dynamic behaviour.

**How to make a route (more) static**
1. **Move the dynamic read down** and wrap it in §<Suspense>§, so only that part is a hole (do not await §params§ or read §cookies()§ at the top of a layout).
2. **Cache the data:** §"use cache"§ with a sensible §cacheLife§ (and a tag for on-demand purges).
3. **Pass runtime values into cached functions** as arguments instead of reading them inside.
4. **List known params** in §generateStaticParams§ so those pages are prebuilt.
5. **Defer randomness and time** with §connection()§ plus Suspense, or cache the value so everyone shares it.

**Real-time examples (PrepHub)**
- A topic page: the header, footer and entry content come from a cached function (§"use cache"§ + §cacheLife§ + a §content§ tag) → static shell.
- The staff-only edit icon reads §cookies()§ inside §<Suspense>§ → a small hole, so the page stays fast and cached for everyone.
- Search reads §searchParams§ → dynamic hole for the results.
- Admin pages are client-rendered behind a login.

**Trade-offs**
- **Static:** fastest first byte, cheapest, best for SEO, but the same for everyone and as fresh as its cache.
- **Dynamic:** personal and always fresh, but slower first byte and server work per request.
- **Mixed (PPR):** use static for the shell and dynamic only where needed.

**In my own words (to remember it):** static rendering means the page is rendered at build time and every visitor gets the same prebuilt result. Dynamic rendering means it is rendered when the user requests it, because it needs the request or fresh data: cookies, headers, search params, params not known at build, uncached data, or random and time values. A dynamic route is just a URL with a variable like §[slug]§, and it can still be static if its params are listed in §generateStaticParams§. In Next.js 16 only the dynamic part is rendered per request, behind Suspense, and the rest stays in the static shell.

**Do not mix these up:** a **dynamic route** (a URL with §[slug]§) is not the same as **dynamic rendering** (rendered at request time). A §/blog/[slug]§ route can be fully static; a route with no variable can be dynamic if it reads cookies. The HTTP method is not what makes a page dynamic.

**Common mistakes**
- Reading §cookies()§ or §searchParams§ at the top of a layout, which blocks the whole route (or fails the build).
- Calling §Date.now()§ or §Math.random()§ in a prerendered component.
- Forgetting that an uncached database query is dynamic.
- Putting per-user data inside a shared §"use cache"§ function.
- Using §force-dynamic§ habits with Cache Components (the option is rejected).
- Thinking one dynamic line still makes the whole page dynamic in Next.js 16 (only that part is dynamic when it is wrapped in Suspense).

**One-line answer:** a route is dynamic when it needs request data, uncached data or non-deterministic values; in Next.js 16 only that part becomes a request-time hole, the rest stays in the static shell.`,
            ["Which APIs make a route dynamic, and why can they not be prerendered?", "What changed between the old model and Cache Components when you read cookies()?", "What does the blocking route error mean and how do you fix it?", "How do you check whether a route is static or dynamic?", "How would you make a mostly static page that shows the user name?"], ["prerendering-vs-dynamic-rendering-cache-components", "partial-prerendering-static-shell-what-problem", "cache-components-why-suspense-required"]),
          nq(G3, "rsc-payload-what-is-it-vs-html", "What is the RSC payload, and how does it differ from HTML?", "A compact serialized React tree (Server Component output plus Client Component references and props); HTML is the painted page, the payload is React's instructions.", "MEDIUM", ["RSC Payload", "Server Components", "Rendering", "Hydration"],
`**Interview answer:** The RSC (React Server Component) payload is a compact, serialized description of the rendered React tree: the output of the Server Components, placeholders for the Client Components with references to their JavaScript files, and the props passed between them. HTML is the finished markup the browser paints for a fast, non-interactive first view, while the RSC payload is data for React: it lines up the server and client trees on the first load and lets a §<Link>§ navigation update only the changed part of the page without a full reload.

**Detailed explanation**

**What it is**
- A **stream of text** in React's Flight format, produced by the server when it renders Server Components. It describes the UI as data, not as markup.
- It contains (from the official docs): the **rendered result of Server Components**, **placeholders where Client Components go with references to their JS files**, and **any props passed from a Server Component to a Client Component**.
- It is **not** a second copy of the page for the user to read; React reads it.

**A real excerpt from PrepHub** (the hydration demo page, requested with the §RSC: 1§ header, development server)
§§§text
// a Server Component's output, as a React element tree
["$","h1",null,{"className":"text-3xl font-bold tracking-tight","children":"Hydration mismatch"},...]

// a placeholder for a Client Component: "$Lbc" means "client reference bc"
["$","$Lbc",null,{},...]

// the client reference: id, which module, which JS chunks to load, which export
bc:I["[project]/src/app/(public)/examples/nextjs/hydration-mismatch/panels.tsx [app-client] (ecmascript)",["/_next/static/chunks/...js"],"HydrationPanels"]
§§§
- The response header was §Content-Type: text/x-component§ and §Vary: rsc, next-router-state-tree, next-router-prefetch, …§ (the same URL returns HTML or the payload depending on the §RSC§ request header).
- The Server Component content (the heading text) is **already rendered inside the payload**; no component code for it is shipped. The Client Component is only a **reference** with the chunks to download. (In production the references use short module ids instead of file paths.)

**RSC payload vs HTML**
| | HTML | RSC payload |
|---|---|---|
| What it is | Finished markup | A serialized React tree (data) |
| Main purpose | A fast, **non-interactive preview** the browser can paint immediately | Lets React **reconcile the server and client trees** and **update the page on navigation** |
| Contains | Rendered DOM for Server **and** Client Components (Client Components are prerendered once on the server) | Server Components' rendered output, **placeholders and chunk references** for Client Components, and the props passed to them |
| Used by | The browser's HTML parser | React in the browser |
| Interactive | No (needs hydration) | Not by itself; React uses it to hydrate and to update |
| Request | A normal document request | §RSC: 1§ header, §?_rsc=…§ cache-busting parameter, §text/x-component§ response |
| On first load | Sent as the page | **Embedded inside the HTML** as §self.__next_f.push(...)§ script tags, so no extra request is needed |
| On later navigation | Not fetched again | **Fetched** (or taken from the prefetch) and cached in the browser for the §stale§ time |

**How they work together**
1. **First visit:** the server renders Server Components into the payload, then uses the payload plus the Client Components to produce the **HTML**. The browser paints the HTML; the payload (embedded in the page) **lines up** the Server and Client trees; the JavaScript **hydrates** the Client Components.
2. **Later §<Link>§ click:** the browser requests only the **RSC payload** for the new route (often already prefetched in production). React applies it to the existing page: shared layouts stay mounted, only the changed segment updates. No full document, no re-downloaded layout.
3. **Prerendered static shell:** at build time the shell is stored as **HTML plus an RSC payload**; the payload is what a client navigation or prefetch uses.

**Why it matters**
- **Less JavaScript:** Server Component code is never shipped; only its output is.
- **Fast navigation:** small updates instead of full page loads, and the same payload is reused for prefetching.
- **Server-first data:** data fetched on the server arrives already rendered.
- **Security point:** props passed from a Server Component to a Client Component travel in the payload, so **anything you pass can be seen in the browser** (never pass secrets).

**How to inspect it**
- DevTools Network tab: filter requests with §_rsc§ after clicking a link, or look at §text/x-component§ responses.
- §curl -L -H "RSC: 1" <url>§ prints the payload (the first response may be a redirect that adds §?_rsc=…§).
- View page source and search for §self.__next_f.push§ to see the payload embedded in the first HTML.

**Common mistakes**
- Thinking the payload is HTML or that it makes the page interactive (hydration does that).
- Thinking Server Component code is sent to the browser (only the rendered output is).
- Passing secrets or whole database records as props to Client Components.
- Confusing it with JSON from an API: it is React's own format, not meant for other clients.

**One-line answer:** HTML is the page to look at, the RSC payload is the instructions React uses to connect that page to Client Components and to update it on navigation.`,
            ["What exactly is inside the RSC payload?", "Why does the first HTML page also contain the RSC payload?", "What does a Link click request: HTML or the RSC payload?", "Why is it unsafe to pass a secret as a prop from a Server Component to a Client Component?", "How would you look at the RSC payload of a page?"], ["rsc-ssr-ssg-isr-csr-ppr-explained", "server-vs-client-components-when-to-use", "hydration-what-it-is-and-why-it-matters"]),
          nq(G4, "client-component-import-server-component-children-pattern", "Can a Client Component import a Server Component? What is the children pattern?", "No direct import, but a Client Component can render Server Components passed as children or props, because the server renders them first.", "MEDIUM", ["Server Components", "Client Components", "Composition", "Context"],
`**Interview answer:** A Client Component cannot import a Server Component: anything a §"use client"§ file imports becomes part of the client bundle, so it would run as client code. But it can **render a Server Component that is passed to it as §children§ (or any prop)**, because the parent Server Component renders it on the server first and the Client Component only receives the finished output in a slot. This is the interleaving pattern, used for modals, tabs, layouts and context providers.

**Detailed explanation**

**Why a direct import does not work**
- §"use client"§ declares a **boundary** between the server and client module graphs. The file with the directive, **everything it imports and the components it renders directly** are included in the client bundle.
- So if a Client Component file imports a Server Component, that component is pulled **into the client bundle** and treated as client code. It loses server-only abilities: it cannot be §async§, cannot read a database or secrets, and a §server-only§ module in it fails the build.

**What works: pass it as §children§ (or a prop)**
§§§tsx
// app/ui/modal.tsx  (Client Component: owns the open/close state)
"use client";
import { useState, type ReactNode } from "react";
export default function Modal({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open cart</button>
      {open && <div role="dialog">{children}</div>}
    </>
  );
}

// app/page.tsx  (Server Component: composes both)
import Modal from "./ui/modal";
import Cart from "./ui/cart";          // an async Server Component that reads the database
export default function Page() {
  return (
    <Modal>
      <Cart />                          {/* rendered on the server, passed into the slot */}
    </Modal>
  );
}
§§§
- The **parent is a Server Component**, so it renders §<Cart />§ **on the server ahead of time**.
- The Client Component receives the already-rendered result as §children§ and decides **where and when** to show it.
- The same works with **any prop**: §<Tabs left={<ServerA />} right={<ServerB />} />§.

**But how does the Client Component get §children§ if it does not import it?** It does not import it. **The parent imports both and puts one inside the other.**
§§§text
page.tsx   (Server Component, no "use client")
 ├─ imports Modal from "./modal"     ← Client Component
 └─ imports Cart  from "./cart"      ← Server Component

modal.tsx  ("use client")
 └─ imports nothing about Cart; it only declares a prop: { children }
§§§
- The §"use client"§ rule covers the **import graph of the file with the directive** (§modal.tsx§ and what it imports). §cart.tsx§ is not in it, so it is not pulled into the client bundle.
- §page.tsx§ has no directive, so it is a Server Component and can import and render any mix of Server and Client Components.
- §children§ is a **prop value that arrives at render time**, not an import. By then the server has already rendered §<Cart />§ into the RSC payload, and the Modal only places the finished output.
- Analogy: a picture frame (the Modal) with an empty slot; the gallery owner (the page) puts the photo (the Cart) in it. The frame never imports the photo.
- It breaks only if §modal.tsx§ itself writes §import Cart from "./cart"§: then §Cart§ joins the client bundle.

**How it works under the hood**
- The **RSC payload** contains the rendered result of the Server Components, plus placeholders for the Client Components and references to their JavaScript files. §<Cart />§'s output is already in the payload; the Modal receives it as a slot.
- Nothing about §<Cart />§'s code is sent to the browser.
- When the Modal's state changes, the Modal re-renders in the browser, but §children§ is the **same server-produced element**: it does not re-run the Server Component.

**Where you use this every day**
- **Context providers:** React context is not supported in Server Components, so you write a Client Component provider that accepts §children§ and render it from the Server layout. In PrepHub the root layout is a Server Component: §<Providers>{children}</Providers>§, where §Providers§ is a Client Component (TanStack Query, theme) and the pages inside stay server-rendered.
- **Modals, drawers, accordions, tabs, carousels:** the client part owns the interaction; the content stays on the server.
- **Layouts with interactive shells:** a client sidebar or menu wrapping server-rendered pages.

**What a Client Component can do with §children§**
- Render it, place it, hide it, wrap it, and pass it along.
- **Not introspect or transform it** (for example, you cannot call server code in it, and it is an opaque element). The props you pass to Client Components must be serializable.

**Try it live:** the [Server Components as children demo](/examples/nextjs/server-client-children) has two panels. In A a Server Component is passed as §children§ of a Client Modal: its token stays the same across every open, so it never re-ran. In B a component is imported by a Client Component: its browser-render count grows each time it opens, because it is client code.

**In my own words (to remember it):** a Client Component cannot import a Server Component, because a file with §"use client"§ and everything it imports go into the client bundle, so an imported Server Component would be treated as client code. But a Client Component can render a Server Component that is passed to it as §children§: the parent Server Component renders it on the server first, and the Client Component just places the result. That is how Context providers, modals and tabs wrap server-rendered content.

**Precision points:** the boundary covers the file with the directive, what it imports and what it renders directly, not the whole app; a Server Component passed as §children§ stays a Server Component (the parent renders it), while an imported one is pulled into the client bundle; and the Server Component does not re-run when the Client Component's state changes.

**Common mistakes**
- Importing a Server Component into a client file and wondering why it fails or runs on the client.
- Marking the **parent** as §"use client"§ to "fix" a mismatch, which turns the whole subtree into client code.
- Passing a function or class instance as a prop from server to client (not serializable).
- Passing secrets as props (everything in props travels in the payload and reaches the browser).
- Forgetting that §children§ is rendered by the **parent's** environment: the Server parent decides, not the Client wrapper.

**One-line answer:** a Client Component cannot import a Server Component, but it can render one passed to it as §children§, because the server renders it first.`,
            ["What happens if a Client Component file imports a Server Component?", "Why does a Server Component passed as children not re-run when the Client Component state changes?", "How do you add a Context provider to a Server Component layout?", "Can you pass a Server Component as a prop other than children?", "What can a Client Component not do with the children it receives?"], ["server-vs-client-components-when-to-use", "rsc-payload-what-is-it-vs-html", "hydration-what-it-is-and-why-it-matters"]),
          nq(G4, "context-and-third-party-providers-app-router", "How do you use Context and third-party providers in the App Router?", "A provider is a Client Component that accepts children, placed deep in a Server layout; wrap client-only libraries in your own client file.", "MEDIUM", ["Context", "Providers", "Client Components", "App Router"],
`**Interview answer:** React context does not work in Server Components, so a provider must live in a Client Component that accepts §children§, and you render it from a Server layout around §{children}§; Server Components passed through it stay server-rendered. Third-party libraries that use hooks or browser APIs but lack §"use client"§ are wrapped in your own small Client Component (or re-exported from one), and providers should sit as deep in the tree as possible so the static parts stay static.

**Detailed explanation**

**Why context needs a Client Component**
- Context is built on React state and re-rendering when a value changes, which belongs to the client side of React. A Server Component renders once on the server and has no state, so §createContext§, §useContext§, §useState§ and providers cannot be used in it (the file must have §"use client"§).
- A Server Component **can render** a provider; it just cannot **define** one.

**The pattern (compiled in strict TypeScript)**
§§§tsx
// app/theme-provider.tsx
"use client";
import { createContext, useContext, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; toggle: () => void };
const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children, initial = "light" }: { children: ReactNode; initial?: Theme }) {
  const [theme, setTheme] = useState<Theme>(initial);
  const value = { theme, toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")) };
  return <ThemeContext value={value}>{children}</ThemeContext>;     // React 19: the context is the provider
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");   // a typed, non-null result for consumers
  return ctx;
}

// app/layout.tsx  (a Server Component)
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>     {/* children are still Server Components, rendered on the server */}
      </body>
    </html>
  );
}
§§§
- **Why the pages stay on the server:** §children§ is already-rendered server output passed into the provider as a slot (see the children pattern question). Wrapping the whole app in a Client Component provider does **not** turn every page into client code.
- **In React 19** §<Context value={...}>§ works directly; before that you wrote §<Context.Provider value={...}>§.

**Several providers: compose them in one file**
§§§tsx
// app/providers.tsx
"use client";
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());      // created once per browser tab
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>{children}</ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
§§§
PrepHub's §src/app/providers.tsx§ is exactly this: a Client Component holding a TanStack Query client (created inside §useState§ so the same client survives re-renders) and a toast provider, rendered in the root layout as §<Providers>{children}</Providers>§.

**Rules and pitfalls**
- **Render providers as deep as possible.** Wrap §{children}§, not the whole §<html>§ document. The docs note this makes it easier for Next.js to optimise the static parts of Server Components. If only the admin area needs a provider, put it in the admin layout, not the root.
- **Create stateful clients inside the component** (§useState(() => new QueryClient())§). A client created at **module scope** on the server would be **shared between users' requests** (data leaking across visitors) and between renders.
- **Memoise the context value** (§useMemo§) or keep it stable: a new object every render re-renders every consumer.
- **Split contexts by update frequency** (state versus dispatch; theme versus user) so a fast-changing value does not re-render unrelated consumers.
- **Context is for rarely changing values** (theme, locale, auth user, a query client). For fast-changing shared state use a store such as Zustand with selectors.
- **Server data into context:** fetch on the server (a Server Component), pass the **promise** to the provider as a prop and read it in Client Components with §use(promise)§ inside Suspense; do not fetch in the provider with an effect if the server can do it.
- **Do not read §cookies()§ or §headers()§ in a provider that wraps everything** without Suspense: with Cache Components it makes the whole tree wait. Read them lower in the tree, behind Suspense.
- **Hydration:** values read from the browser (§localStorage§, §matchMedia§) differ from the server render; initialise the same on both and update in an effect (or use the inline-script pattern for the theme, as PrepHub does with §suppressHydrationWarning§ on §<html>§).

**Third-party components**
Many libraries (carousels, modals, charts, editors, UI kits) use hooks or browser APIs. If the package already has §"use client"§ in its entry, you can import it in a Server Component. If not, using it in a Server Component fails (it calls §useState§ on the server), so **wrap it in your own Client Component**:
§§§tsx
// app/ui/carousel.tsx
"use client";
import { Carousel } from "acme-carousel";      // the package has no "use client" directive
export default Carousel;                        // re-export: now a Server Component can import this file safely
§§§
A Server Component then imports §@/app/ui/carousel§ normally. The same applies to providers from libraries (§next-themes§, MUI or Chakra theme providers, Redux §<Provider>§, Apollo): put them in your §providers.tsx§ Client Component.

**The reverse: keep server-only code server-only**
Use §import "server-only"§ in modules with secrets or database access, so an accidental import from a Client Component becomes a build error.

**Real-time example**
A dashboard needs a theme, a TanStack Query client, toasts and the signed-in user. §Providers§ (client) holds the first three and wraps §{children}§ in the root layout; the user is fetched in the dashboard's Server layout and passed as a promise to a §UserProvider§ placed in that layout only, so marketing pages never load it; a third-party chart library is wrapped in a one-line client file.

**Common mistakes**
- Adding §"use client"§ to the root layout "to use context" (the whole app loses server rendering benefits).
- Calling §useContext§ in a Server Component.
- A module-level §QueryClient§ (shared across requests).
- Wrapping §<html>§ or putting every provider at the root when few pages need them.
- A new context value object each render.
- Forgetting the wrapper for a library without §"use client"§ and getting "useState only works in Client Components" errors.

**One-line answer:** providers are Client Components that take §children§, rendered from a Server layout as deep as possible; wrap non-client third-party libraries in your own client file.`,
            ["Why can't a Server Component create or read context?", "Does wrapping the app in a Client Component provider make all pages client-rendered?", "Why create the QueryClient inside useState?", "How do you wrap a third-party component that has no use client directive?", "How do you get server-fetched data into a context?"], ["client-component-import-server-component-children-pattern","server-vs-client-components-when-to-use","context-vs-redux-zustand-react-query"]),
          nq(G1, "generate-static-params-dynamicparams-cache-components", "generateStaticParams and dynamicParams: what do they do, and what replaces them with Cache Components?", "generateStaticParams lists the pages to prebuild; dynamicParams (404 or on-demand) is gone with Cache Components, where unlisted values get the shell and you use notFound() for invalid ones.", "MEDIUM", ["generateStaticParams", "dynamicParams", "Cache Components", "ISR"],
`**Interview answer:** §generateStaticParams§ returns the list of values for a dynamic segment (such as §[slug]§) that Next.js should prerender at build time, and §dynamicParams§ used to decide what happened to values not in that list: §true§ generated them on demand and §false§ returned a 404. With Cache Components §dynamicParams§ is not available: unlisted values get the static App Shell immediately and are filled in at request time, §generateStaticParams§ must return at least one value, and you reject invalid values yourself with §notFound()§.

**Detailed explanation**

**1. generateStaticParams**
§§§tsx
// app/blog/[slug]/page.tsx
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));      // [{ slug: "a" }, { slug: "b" }]
}
§§§
- It runs **at build time**; each returned object becomes a prerendered page (§/blog/a§, §/blog/b§). It returns **parameter values**, not URLs.
- **Benefits:** the first visitor gets ready-made HTML, crawlers see full content, and it is required for §output: "export"§ (plain static files).
- **Cost:** build time and storage grow with the list, so list the **popular or predictable** pages, not every record.
- It replaces §getStaticPaths§ from the Pages Router. Nested dynamic segments receive the parent params (§generateStaticParams({ params })§).

**2. dynamicParams (the classic option)**
§§§tsx
export const dynamicParams = true;    // default: unlisted values are generated on the first request, then cached
export const dynamicParams = false;   // unlisted values return 404
§§§
- It replaced §fallback: true | false | "blocking"§ from §getStaticPaths§.
- **§false§** suited a fixed set of pages (a documentation site with known sections); **§true§** suited an open-ended set (millions of products where only the best sellers are prebuilt).

**3. What changes with cacheComponents: true**
| Classic | With Cache Components |
|---|---|
| §export const dynamicParams§ | **Not available**; the build rejects it |
| An empty §generateStaticParams§ meant "build nothing now" | It **must return at least one value**, or the build fails |
| §dynamicParams = true§ | The **default behaviour**: unlisted values are served the generic **App Shell** at once (Next.js 16.3 and later), then rendered in the background and cached for the next visitor |
| §dynamicParams = false§ (404 for unknown values) | You call **§notFound()§** in the page when the value is not valid |
| §fallback: true§ loading skeleton | Your §<Suspense>§ fallback inside the shell |

**Why at least one value:** with the flag on, the build proves the route has no unguarded dynamic access by rendering it with real params. An empty list gives it nothing to render and check, so it fails. (If you truly do not know values at build time, the docs suggest a placeholder value that you handle with §notFound()§, at the cost of weaker build-time validation.)

**The replacement for "404 on unknown values"**
§§§tsx
export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Post params={params} />                  {/* pass the promise down; await it inside Suspense */}
    </Suspense>
  );
}
async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);             // a cached function
  if (!post) notFound();                        // this is the old dynamicParams = false
  return <article>{post.title}</article>;
}
§§§
**A caveat:** when §notFound()§ fires inside a streamed (Suspense) part, the HTTP status can already be **200**, because the status line goes out with the shell. PrepHub saw this for unknown slugs.

**How the unlisted case works at runtime (ISR with Cache Components)**
1. A visitor opens an unlisted URL and immediately gets the **App Shell** (the generic part that does not depend on the URL), with the param-specific parts streaming in.
2. Next.js **renders that URL in the background** with the real params and caches the result.
3. The next visitor gets the upgraded page. A §<Link>§ prefetch counts as the first visit.
4. Params are resolved in route order; a value not returned by §generateStaticParams§ stops deeper params from being upgraded.
5. **Do not §await params§ at the top of a layout:** pass the promise down and await it inside §<Suspense>§, otherwise unknown values cannot produce a shell.
- Requirements: §cacheComponents§ and §partialPrefetching§ enabled.

**Real-time example (PrepHub)**
The topic page returns the real topic slugs from the API in §generateStaticParams§ (it must not be empty). A mistyped topic slug is rejected with §notFound()§ instead of a route option. The topic data comes from a cached function with a tag, so an admin's save refreshes it.

**In my own words (to remember it):** §generateStaticParams§ returns the list of parameter values, such as every slug, for a dynamic route, and Next.js builds those pages at build time. §dynamicParams§ decided what happens to a value that is not in that list: with true it was generated when a user requested it and then cached, with false it returned a 404. With Cache Components §dynamicParams§ is gone, so an unlisted value gets the static shell and is rendered on the first visit, and I use §notFound()§ to reject invalid values.

**Common slips to avoid:** §dynamicParams§ is not a second list or a different way to generate pages, it is the **rule for values outside the list**; §generateStaticParams§ returns parameter values (§{ slug: "a" }§), not URLs; and "dynamic params" as an idea (values known only at request time) is not the same thing as the §dynamicParams§ option.

**Common mistakes**
- Returning §[]§ (a build error with Cache Components).
- Keeping §export const dynamicParams§ after enabling the flag.
- Prerendering every record, so builds become slow.
- Forgetting §notFound()§ for invalid values, so an empty or erroring page shows.
- Awaiting §params§ in a layout, which blocks the shell.
- Expecting a 404 status when §notFound()§ runs inside a streamed part.

**One-line answer:** generateStaticParams lists the pages to prebuild; dynamicParams (404 or on-demand) is gone with Cache Components, where unlisted values get the shell and you use notFound() for invalid ones.`,
            ["What does generateStaticParams return, and when does it run?", "What did dynamicParams true and false do?", "Why must generateStaticParams return at least one value with Cache Components?", "How do you return a 404 for an unknown slug with Cache Components?", "What does a visitor get on the first visit to a URL that was not prebuilt?"], ["cache-components-generate-static-params-required","isr-incremental-static-regeneration-nextjs-16","partial-prerendering-static-shell-what-problem"]),
          nq(G1, "use-cache-cachetag-updatetag-revalidatetag-revalidatepath", "How do use cache, cacheTag, updateTag, revalidateTag and revalidatePath work together, and when do you use each?", "use cache stores, cacheTag labels, updateTag expires now, revalidateTag marks stale, revalidatePath refreshes a route; cacheLife is the time fallback.", "HARD", ["Caching", "Cache Components", "Revalidation", "Server Actions"],
`**Interview answer:** §"use cache"§ stores a function's result, §cacheTag§ puts a label on that stored copy, and then one of three calls refreshes it after a change: §updateTag§ expires the labelled data now so the next read waits for fresh data (Server Actions only), §revalidateTag§ marks it stale so the next visitor gets the old copy once while it refreshes (Server Actions and Route Handlers), and §revalidatePath§ refreshes what a particular page's route used. Tags follow the data across every page; a path follows one page; a §cacheLife§ time window is the safety net when no event tells you the data changed.

**Detailed explanation**

**The five pieces and their jobs**
| Piece | Job | Where it goes |
|---|---|---|
| **§"use cache"§** | Stores the result of a function or component (the cached copy) | Top of the function or component |
| **§cacheLife§** | The time rule: how long the copy stays fresh | Inside the cached function |
| **§cacheTag("name")§** | **Labels** the copy so it can be found later; does nothing by itself | Inside the cached function |
| **§updateTag("name")§** | **Expires** the labelled data now; the next read waits for fresh data | **Server Actions only** |
| **§revalidateTag("name", profile)§** | Marks the labelled data **stale**; old copy served once while it refreshes | Server Actions and Route Handlers |
| **§revalidatePath("/route")§** | Expires what that **page's route** used | Server Actions and Route Handlers |

**The scenario used to learn it: a shop price on two pages**
§§§ts
// the cached read, used by BOTH the shop page and the dashboard page
export async function getMenu() {
  "use cache";
  cacheTag("menu");                                   // the label
  cacheLife({ stale: 30, revalidate: 20, expire: 120 });   // the time-based safety net
  return db.menu.find();
}

// a Server Action: the owner saves a new price
"use server";
export async function savePrice(price: number) {
  await db.menu.update({ price });
  updateTag("menu");                                  // the next read gets the new price at once
}
§§§
The owner changes the price from 100 to 110 in the database. The cache still holds 100 until something tells it otherwise.

**What each call does (measured in a production build of the live demo)**
| Call after the save | The next view |
|---|---|
| **Nothing** (time-based only) | Still **100** on both pages; after about 20 seconds (the §revalidate§ window) the next load shows **110** |
| **§updateTag("menu")§** | **110 at once**, on the page and on every page using the tag |
| **§revalidateTag("menu", "max")§** | Right after the action the page still showed the **old 100**; the next reload showed **110** (stale-while-revalidate) |
| **§revalidateTag("menu", { expire: 0 })§** | **110 at once** (the old copy is never served); allowed in Route Handlers |
| **§revalidatePath("/shop")§** pressed while viewing the **dashboard** | Dashboard stayed on the old price; opening the shop page showed **110**, and then the dashboard did too |

**How it works inside**
- The cache keeps, per tag, a **stale** time and an **expired** time. On every read the entry's creation time is compared with them: **expired** means the entry is treated as missing (the reader waits for a recompute); **stale** means the entry is served and a refresh starts in the background.
- §updateTag§ sets expired to now. §revalidateTag§ sets stale to now and expired to now plus the profile's §expire§ (§"max"§ is a one-year window, so visitors are always served stale content while it refreshes; §{ expire: 0 }§ means expired at once).
- Entries rendered by a page also carry an implicit tag for that page's path (and its parent paths). §revalidatePath§ expires that path tag, so the entry is treated as expired for **readers of that route**; a page that is not a descendant of that path keeps the old copy until a reader on that path refills the shared entry.
- The refresh is **triggered by a visit**, not by the call; a page nobody opens is not recomputed.

**Which one do you use?**
1. **A user saved something and must see it on the next screen:** §updateTag§ in the Server Action.
2. **A webhook or background job changed the data, a small delay is fine:** §revalidateTag(tag, "max")§ in a Route Handler.
3. **It must disappear now (a takedown, a wrong price) from a webhook:** §revalidateTag(tag, { expire: 0 })§.
4. **You know the page but did not tag the data:** §revalidatePath§ (and remember it is reader-based).
5. **The data changes with no event:** a §cacheLife§ time window.
6. **Most real apps combine** a time window (safety net) with a tag purge (instant). PrepHub caches public data for about a minute and its admin Server Action expires the §content§ and §settings§ tags with §{ expire: 0 }§ after every save.

**Tag or path?**
Tags follow the **data**: one call refreshes every page that uses it, so they are precise. A path follows a **page**: easier when the data is made of many pieces you did not tag, but less precise. Prefer tags for shared data.

**Gotchas**
- **No §cacheTag§ means nothing to revalidate**, and the tag name is case-sensitive (256 characters at most).
- **Save first, then invalidate**; the reverse refills the cache with the old value.
- §updateTag§ outside a Server Action throws; §revalidateTag§ with one argument is deprecated.
- **Invalidate on every write path** (admin screen, import job, webhook), not just one.
- **With several ECS tasks the default tag state is per instance**; a purge on one task does not reach the others, so use a shared cache handler.
- §revalidatePath§ on a dynamic route needs the §type§ argument (§"page"§ or §"layout"§).
- **The default in-memory handler treats an entry past its §revalidate§ time as missing** in production, so the time window refreshes with a short wait rather than a stale-then-fresh sequence.

**Try it live:** the [revalidation demo](/examples/nextjs/revalidation) has a shop page and a dashboard page reading one tagged cache entry, the live database value next to it, and a button for each call above.

**In my own words (to remember it):** §revalidateTag§ works on data: everything with that tag is refreshed, on every page that uses it. §revalidatePath§ works on a page: the cached data that route used is refreshed the next time that route renders. With §updateTag§ or §revalidateTag§ with §expire: 0§ the next visitor waits for fresh data, while §revalidateTag§ with §"max"§ shows the old copy once and refreshes in the background.

**Common mistakes**
- Saying "the next visitor always gets fresh data" (not with §"max"§).
- Expecting §revalidatePath§ to refresh other pages that show the same data.
- Forgetting the tag, or misspelling it.
- Calling the revalidate function before the database save has finished.
- Relying only on the time window when users must see their own changes.

**One-line answer:** §"use cache"§ stores, §cacheTag§ labels, §updateTag§ expires now (Server Actions), §revalidateTag§ marks stale (webhooks too), §revalidatePath§ refreshes one page's route, and §cacheLife§ is the time-based fallback.`,
            ["What does cacheTag do on its own?", "When do you use updateTag and when revalidateTag?", "What does a visitor see right after revalidateTag with max?", "Why is revalidatePath less precise than a tag?", "How do time-based and on-demand revalidation work together?", "Why is updateTag not available in a Route Handler?"], ["cache-components-use-cache-directive","cache-components-revalidatetag-updatetag-cachetag","cache-components-cachelife-vs-cachetag","how-caching-works-internally-nextjs-16","nextjs-page-showing-stale-data-debugging"]),
          nq(G1, "runtime-data-cookies-headers-searchparams-need-suspense", "Why does runtime data (cookies, headers, searchParams) need Suspense?", "Runtime data exists only when a request arrives, so the part that reads it is a hole: the fallback is in the static shell and the content streams in per request.", "MEDIUM", ["Suspense", "Runtime data", "Cache Components", "Streaming"],
`**Interview answer:** Runtime data (§cookies()§, §headers()§, §searchParams§, §params§ not known at build time) only exists when a real request arrives, so it cannot be known while Next.js prerenders the static shell at build time. A §<Suspense>§ boundary marks the hole: its fallback goes into the shell, and the real content is rendered per request and streamed in, so the rest of the page stays static and instant. Without a boundary, one runtime read would make the whole route wait for the request, and with Cache Components Next.js reports a "blocking route" error instead of silently making everything dynamic.

**Detailed explanation**

**What counts as runtime data**
| Runtime API | Why it needs a request |
|---|---|
| §cookies()§ | The browser's cookies arrive with each request |
| §headers()§ | Request headers (user agent, language, auth) |
| §searchParams§ (the page prop) | The query string (§?q=shoes§) differs for every request |
| §params§ for values **not** returned by §generateStaticParams§ | The URL segment is unknown at build time |
| §connection()§, §draftMode()§ | Explicit "wait for a request" markers |
| Client hooks §useSearchParams()§ and §usePathname()§ in a dynamic route | Same reason: URL data known only per request |
(Uncached data such as a database query and non-deterministic values such as §Date.now()§ and §Math.random()§ behave the same way: they cannot be frozen into the build.)

**Why Suspense: the build-time picture**
1. At build time Next.js **prerenders** each route into a **static shell**: HTML and an RSC payload that can be served from a CDN.
2. There is **no request** during the build: no user, no cookies, no query string. A component that reads one **cannot finish rendering**.
3. React needs a place to **stop and put something else**. That place is the nearest **§<Suspense>§ boundary** above the component: the **fallback** is rendered into the shell, and the part below it becomes a **hole**.
4. At request time the shell is sent immediately, then the server renders the holes with the real request data and **streams** them in.
5. **If there is no boundary above the read**, there is no valid place to stop: the only options are to make the **entire route** wait for the request (so nothing is prerendered, the first byte is slow, and navigation is not instant) or to fail. With Cache Components Next.js chooses to **tell you**, so you decide on purpose.

**The error you get without it (seen in this project)**
§§§text
Error: Route "/[category]/[section]/[entry]": Next.js encountered runtime data during prerendering or a navigation.
§cookies()§, §headers()§, §params§, or §searchParams§ accessed outside of §<Suspense>§ prevents the route from being
prerendered or the navigation from being instant, leading to a slower user experience.

Ways to fix this:
  - [stream] Provide a placeholder with §<Suspense fallback={...}>§ around the data access
  - [block] Set §export const instant = false§ to allow a blocking route
§§§
The three ways out: **stream** it (Suspense), **cache** it (pass the runtime value into a §"use cache"§ function as an argument), or **block** on purpose (§export const instant = false§).

**How to do it well**
§§§tsx
// BAD: reading cookies at the top of the page makes the whole page depend on the request
export default async function Page() {
  const user = await getUser((await cookies()).get("token")?.value);
  return <Layout user={user}><ExpensiveStaticContent /></Layout>;
}

// GOOD: only the personal bit is a hole
export default function Page() {
  return (
    <Layout>
      <ExpensiveStaticContent />                  {/* in the static shell */}
      <Suspense fallback={<GreetingSkeleton />}>
        <Greeting />                              {/* reads cookies(): rendered per request, streamed in */}
      </Suspense>
    </Layout>
  );
}
async function Greeting() {
  const token = (await cookies()).get("token")?.value;
  return <p>Hello, {token ? (await getUser(token)).name : "guest"}</p>;
}
§§§
- **Read runtime data as low in the tree as possible**, and pass **promises** (not awaited values) down to the component that needs them. §await params§ in a layout makes everything below wait.
- **Make the fallback the same size** as the content, to avoid layout shift.
- **Caching with runtime values:** extract the value and pass it as an **argument** to a cached function (§getCart(sessionId)§ with §"use cache"§); the argument becomes part of the cache key. §"use cache: private"§ exists for cases where that is impossible.
- **Client hooks:** a Client Component using §useSearchParams()§ also needs a Suspense boundary above it on a statically rendered route.

**Consequences to know**
- **Status codes:** the status line is sent with the shell, so a §notFound()§ raised inside a streamed hole can still return **200** (PrepHub saw this).
- **Bots and crawlers** are given a fully rendered dynamic page rather than the shell.
- **Caching:** cookies make the response personal: never put the result into a shared cache entry without the user id as an argument.
- **Measured in this project:** a page with 1.5 s of server work had a first byte of **3 ms** with a static shell and **1509 ms** without one, while the total time stayed the same.

**Real-time example (PrepHub)**
Public entry pages are cached for everyone, but staff see an edit icon. The icon is a small server component that reads §cookies()§ and is rendered inside §<Suspense fallback={null}>§, so the article stays in the static shell and only the icon is a per-request hole. The search page reads §searchParams§ inside a Suspense boundary, so the header, footer and layout are prerendered and only the results stream in. Admin pages, which sit behind a client-side login guard, opt out with §export const instant = false§.

**Common mistakes**
- Reading §cookies()§ or §searchParams§ at the top of a layout or page.
- Putting the boundary too high (a whole-page fallback), which hides most of the benefit.
- Wrapping the **parent** of the boundary in the read, so the boundary has nothing to catch.
- A fallback that is much smaller than the content (layout shift).
- Using §instant = false§ everywhere to silence the error.
- Expecting a correct 404 status from §notFound()§ inside a streamed part.

**One-line answer:** runtime data does not exist at build time, so the part that reads it must sit behind Suspense; the fallback goes in the static shell and the real content streams in per request.`,
            ["What is runtime data and what are examples?", "What happens at build time when a component reads cookies()?", "What are the three ways to fix the blocking route error?", "Why should you read cookies as low in the tree as possible?", "How can you cache something that depends on a cookie value?"], ["cache-components-why-suspense-required","static-vs-dynamic-rendering-what-makes-route-dynamic","partial-prerendering-static-shell-what-problem","cache-components-instant-export"]),
          nq(G1, "instant-navigation-validation-export-instant", "What is instant navigation validation in Next.js 16, and what does export const instant do?", "A dev-time check that navigations can show content at once; export instant opts a segment in or out, and the fixes are caching or a Suspense boundary.", "HARD", ["Instant navigation", "Cache Components", "Suspense", "Validation"],
`**Interview answer:** A navigation is instant when the browser can show something the moment the user clicks, because static, cached or fallback content is already available while the rest streams in. Instant navigation validation is a development-time check (Cache Components only) that reports where a navigation into a segment would block, for example a missing §<Suspense>§ boundary or uncached data, and §export const instant§ controls it per segment: §true§ opts in, §false§ says this segment is allowed to block, and §{ level }§ sets the severity. It only warns in development; the build and production are not affected.

**Detailed explanation**

**What "instant" means**
- **Instant:** at the click, the page can start rendering immediately: static content, cached content and §<Suspense>§ fallbacks appear at once, and the server streams the remaining parts into the fallbacks. (This assumes warm caches; a cold cache still needs one computation.)
- **Not instant (blocking):** the click does nothing visible until the server has finished rendering the new page, so the old page just sits there.

**A direct visit and a client navigation are different**
- **Direct visit (page load):** the whole tree renders from the document root. The static shell comes from the CDN, and the nearest §<Suspense>§ anywhere in the tree catches anything that suspends.
- **Client navigation** between §/shop/shoes§ and §/shop/hats§: only the components **below the layout both routes share** re-render. A §<Suspense>§ in the **root layout** sits above that re-render scope and does **not** help.
- So a page can pass the page-load check and still **block on client navigations**; the boundary must exist below the shared layout. (Client hooks also differ: §useSearchParams()§ suspends in a server render but resolves immediately on a client navigation.)

**What the validation does**
- For every validated route it simulates both the **page load** and **client navigations at different points of the route hierarchy**, and reports **which navigation would block, where a boundary is missing, and which data arrives uncached**.
- It runs **only in development** and shows errors in the dev overlay and console. **The build and production are not affected.**
- Next.js does not prefetch in development, so navigations may *feel* slower there; the validation reflects what will happen under §next start§, where prefetching is on.
- The fix is nearly always one of: **cache** the data (§"use cache"§), or put a **§<Suspense>§ boundary** around the part that reads runtime or uncached data.

**The §instant§ export**
§§§tsx
// layout.tsx or page.tsx (Server Components only)
export const instant = true;                  // validate this segment (at the globally configured level)
export const instant = false;                 // this segment is allowed to block: do not validate it
export const instant = { level: "warning" };  // opt in with options (warning is the only level today)
§§§
- Works **only with §cacheComponents§**, and **cannot be used in Client Components**.
- **§false§** is for a segment that cannot be instant (for example a page behind a client-side login guard) and for a **shared layout** you cannot make instant while deeper pages still must be. You do not need §false§ on ancestors of an instant page just because they block.
- A §false§ **high in the tree** also turns off the **static shell validation** (each page must produce a non-empty prerendered shell) for everything below it; a §false§ on the root layout disables it for the whole app, so put it as low as possible.

**Validation levels (global default)**
| Level (§experimental.instantInsights.validationLevel§) | What is validated |
|---|---|
| **§"warning"§** (framework default) | **Every Page and Default segment**, in development |
| **§"manual-warning"§** | Only segments that export §instant§ explicitly, in development |
Framework error routes (§/_global-error§, §/_not-found§) are excluded from implicit validation. The default may change in future versions, so pin the level if you rely on it.

**Tools**
- **Navigation Inspector** (Next.js DevTools): freezes the page at its initial loading state (static shell on a direct visit, the prefetched destination on a client navigation) so you can see what is in the shell.
- **React DevTools Suspense panel:** shows which boundary covers which part.
- **§@next/playwright§ §instant()§ helper:** asserts in CI that the UI is available immediately on navigation, so regressions fail a test.
- **Partial prefetching:** with §partialPrefetching: true§ each visible §<Link>§ prefetches the destination's **App Shell**, which is what makes client navigations instant; §prefetch={true}§ also resolves the link's URL data.

**What happened in PrepHub (a real story)**
- With Cache Components on, dev validated every page. Pages whose content sits behind a **client-side login guard** (the whole admin area) cannot show anything on the server, so validation reported "Could not validate that a segment in your UI has instant navigation" for each of them, and the public section and entry pages reported blocking runtime reads.
- Putting §instant = false§ on the **layout** did **not** silence the page-level validation; the page that is validated needs its own export.
- We tried §validationLevel: "manual-warning"§ (validate only opted-in segments), and later turned full validation back on and added §export const instant = false§ to the **14 pages** that report it (12 admin pages and the public section and entry pages), each with a comment saying why. Afterwards the dev server logged no instant errors for any route.
- Public reading pages deliberately **block** (the old page stays until the next is ready, like turning a page), so §false§ states that intent explicitly.

**Real-time example**
A store has §/store/[slug]§. The product info is a cached function inside its own §<Suspense>§, the live inventory is a runtime read inside another, and the page uses §instant = true§. Validation then confirms that navigating from one product to another shows the cached shell and two fallbacks instantly; remove a boundary and the overlay names the component that would block.

**In my own words (to remember it):** §instant§ is a segment setting for Next.js's development check on instant navigation. Setting it to §false§ tells Next.js that this page is allowed to block and should not be validated. I use it on pages like the admin pages, where the app must first check on the client whether the user is logged in, so nothing can be shown instantly from the server. It only controls the warnings; it does not make the page itself faster.

**Common slips to avoid:** "instant navigation" is the goal and §instant§ is the setting that controls its validation; §false§ does not change how the page behaves, only whether it is checked; and it works only with Cache Components and only in development.

**Common mistakes**
- Thinking validation fails the build (it is dev-only warnings).
- Putting §instant = false§ on a layout and expecting the pages to be exempt.
- Using §false§ everywhere to silence warnings instead of adding a boundary or a cache.
- A boundary only in the root layout (it does not cover client navigations).
- Judging instant feel in development, where nothing is prefetched.
- Using §instant§ in a Client Component (an error).

**One-line answer:** instant navigation validation is a dev-time check that a navigation can show something at once; export instant opts a segment in or out, and the fixes are caching or a Suspense boundary below the shared layout.`,
            ["What makes a navigation instant?", "Why can a page pass on page load but block on a client navigation?", "What do instant true and instant false mean?", "What is the difference between warning and manual-warning?", "Does instant validation run in production or fail the build?", "How would you test instant navigations in CI?"], ["cache-components-instant-export","runtime-data-cookies-headers-searchparams-need-suspense","partial-prerendering-static-shell-what-problem","nextjs-prefetching-how-it-works"]),
          nq(G1, "instant-vs-suspense", "instant vs Suspense: what is the difference and when do you use each?", "Suspense changes behaviour (fallback plus streaming); instant only controls the dev validation, and false means this segment is allowed to block.", "MEDIUM", ["Suspense", "Instant navigation", "Cache Components"],
`**Interview answer:** §<Suspense>§ is a React component that changes behaviour: it shows a fallback for the part that suspends and streams the real content in, so that part no longer blocks the page. §export const instant§ is a Next.js segment option that changes nothing at runtime: it controls the development validation that warns when a navigation would block, where §true§ asks for the check and §false§ says "this segment is allowed to block". They are two answers to the same warning: Suspense fixes the blocking, §instant = false§ accepts it on purpose.

**Detailed explanation**

**Side by side**
| | §<Suspense>§ | §export const instant§ |
|---|---|---|
| **What it is** | A React component (the mechanism) | A route segment config export (a validation setting) |
| **Where** | Around the part of the tree that suspends | In a §layout.tsx§ or §page.tsx§ (Server Component) |
| **Effect at runtime** | **Yes:** the fallback goes in the static shell and the content streams in | **None:** the page behaves exactly the same |
| **Effect in development** | Removes the warning because the problem is fixed | §true§ turns the check on for the segment; §false§ turns it off |
| **Effect on the build and production** | Real: a faster first paint, a static shell | None (validation is development-only) |
| **Needs Cache Components** | It works everywhere in React | Yes; only with §cacheComponents§ |
| **Purpose** | Make the page load progressively | Say "check this" or "this one may block" |

**The warning offers both as ways out**
§§§text
Ways to fix this:
  - [stream] Provide a placeholder with <Suspense fallback={...}> around the data access
  - [block] Set export const instant = false to allow a blocking route
§§§
- **[stream]** actually removes the blocking: users see the fallback at once.
- **[block]** leaves the page blocking and tells the validator you know. Nothing becomes faster.

**How they are used together**
- A page with a boundary in the right place passes the check; no §instant§ export is needed (with the default level every Page segment is validated anyway).
- §instant = true§ on a page **asserts** "this must stay instant", so a future change that removes a boundary or reads runtime data higher up shows up as a warning.
- §instant = false§ is for a segment that **cannot** be made instant: for example a page behind a client-side login guard, or a shared layout that must load data before anything can show.

**Examples from PrepHub**
- **Suspense (real fix):** the staff edit icon reads §cookies()§ inside §<Suspense fallback={null}>§; the search results read §searchParams§ inside a boundary. The article and the layout stay in the static shell.
- **instant = false (accepted blocking):** the 12 admin pages (a client-side login guard renders nothing on the server) and the reading pages that deliberately wait so the old page stays until the next one is ready.

**How to decide**
1. Can the slow or runtime part be isolated? **Wrap it in Suspense** (and cache what you can).
2. Is the whole segment inherently dynamic or client-gated? Mark it **§instant = false§** with a comment saying why.
3. Do you want a safety net against regressions? Add **§instant = true§** (and the Playwright §instant()§ helper in CI).
4. Never use §false§ as a way to hide a problem you could fix with a boundary.

**"If a page has Suspense, why do I need instant at all?"** Often you do not. Suspense is what makes the part non-blocking; a page with the right boundaries is already fast and passes the check. §instant§ is needed only in two cases:
1. **§instant = true§ as a safety net:** today the boundaries are in the right place; later someone reads §cookies()§ higher up and the page quietly stops being instant. §true§ makes the development check warn, so the regression is caught. It is a guard, not the fix.
2. **§instant = false§ where Suspense cannot help or is not wanted:** a client-gated page (the server renders nothing until the client login guard knows the user, so there is no server content to put a fallback around and nothing to validate), or a page that blocks **on purpose** so the old page stays until the next is ready instead of flashing a skeleton.
Think of a car: Suspense is the brake and §instant§ is the warning light on the dashboard. You do not use the light instead of the brake; you mark it "not applicable" only for a vehicle that cannot have that brake.

**In my own words (to remember it):** Suspense is a React component that shows a fallback while part of the page streams, so the user does not wait for the whole page and navigation feels faster. §instant§ is a Next.js setting for the development validation: §true§ checks that a navigation can show something at once, and §false§ says this segment is allowed to block, so it should not be checked. If a page already has the right Suspense boundaries, it is fast and does not need §instant§. I use §instant = false§ only where Suspense cannot help, such as admin pages that depend on a client-side login check.

**Common mistakes**
- Treating §instant = false§ as a performance fix (it only silences the check).
- Thinking Suspense is "for the validator" (it is real UI behaviour).
- Putting §instant = false§ on a layout and expecting the pages to be exempt.
- Adding a boundary in the root layout and assuming client navigations are covered (it must be below the shared layout).
- Using §instant§ in a Client Component, or without Cache Components.

**One-line answer:** Suspense actually makes the part non-blocking; instant only controls whether the dev check runs, and false means "allowed to block".`,
            ["Which one changes runtime behaviour?", "What does instant false do to the page?", "When would you use instant false instead of Suspense?", "Why is a Suspense boundary in the root layout not enough for client navigations?", "What does instant true add if the page already has boundaries?"], ["instant-navigation-validation-export-instant","cache-components-instant-export","runtime-data-cookies-headers-searchparams-need-suspense","cache-components-why-suspense-required"]),
          nq(G1, "caching-multiple-instances-shared-cache-handler-redis", "How does caching behave with multiple instances or containers, and how do you share it (cache handler, Redis)?", "Each instance has its own in-memory cache and tag state; share both through a custom cache handler backed by Redis.", "HARD", ["Caching", "Cache Components", "Redis", "Production", "Deployment"],
`**Interview answer:** By default every Next.js instance keeps its own cache in its own memory, so with several containers each one has its own copy, a purge on one container does not reach the others, and visitors can see different content depending on which container answers. To share the cache you plug in your own cache handler backed by Redis (§cacheHandlers§ for §"use cache"§, §cacheHandler§ for classic ISR and fetch data) and keep the tag-expiry information in Redis too, so that one §revalidateTag§ is seen by every container.

**Detailed explanation**

**What goes wrong without a shared cache**
- Each ECS task or container has its **own in-memory LRU** (50 MB, §cacheMaxMemorySize§) and its own list of "tag X expired at time T".
- A user clicks Save on container A, the Server Action calls §updateTag("entries")§ and **only A** forgets the entry. B and C still serve the old copy until its §revalidate§ / §expire§ time passes.
- Worse, a load balancer sends the same visitor to A (fresh) then B (stale): content seems to flip back and forth.
- Every container also warms its own cache, so the database gets N times the first-request load, and each deploy starts all N caches empty.

**The two config keys (they are different things)**
§§§ts
// next.config.ts
const nextConfig = {
  cacheComponents: true,
  // "use cache" entries (Cache Components)
  cacheHandlers: {
    default: require.resolve("./cache-handlers/redis.mjs"),
    // remote: "..."  // optional: a different store for "use cache: remote"
  },
  // classic ISR pages, fetch Data Cache, revalidatePath
  cacheHandler: require.resolve("./cache-handlers/isr-redis.mjs"),
  cacheMaxMemorySize: 0, // 0 = no in-memory copy for the singular cacheHandler
};
§§§
- **§cacheHandlers§ (plural)** is for §"use cache"§ output. It is an object: §default§, §remote§ (used by §"use cache: remote"§), §static§, or your own names.
- **§cacheHandler§ (singular)** is for the older incremental cache (ISR, §fetch§ Data Cache, the Full Route Cache). Self-hosted multi-instance apps that use ISR need this one.
- A page can use both, so a Redis setup often needs both files.

**What a handler must implement (the §"use cache"§ interface)**
§§§ts
interface CacheHandler {
  get(cacheKey, softTags): Promise<CacheEntry | undefined>;
  set(cacheKey, pendingEntry: Promise<CacheEntry>): Promise<void>;
  refreshTags(): Promise<void>;              // pull the latest tag state before a request
  getExpiration(tags): Promise<Timestamp>;   // newest "this tag expired at" for these tags
  updateTags(tags, durations?): Promise<void>; // write "tag expired now" for everyone
}
§§§
- **§set§** receives a stream that may still be writing: await it, buffer it, store the bytes plus §tags§, §timestamp§, §revalidate§, §expire§.
- **§get§** must return §undefined§ if the entry is past §expire§, or if one of its tags was expired **after** the entry's §timestamp§.
- **§updateTags§ and §getExpiration§ are the part that makes a purge global:** write the expiry time to Redis, and read it from Redis (not from a local variable).
- A **second store is needed for tags**: a Redis hash or sorted set mapping tag to "expired at" time, shared by every container. If the tags stay in process memory, the cache entries are shared but the purges are not.

**A minimal Redis outline**
§§§ts
// cache-handlers/redis.mjs (outline, not production-ready)
import { createClient } from "redis";
const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();
const prefix = "next:" + process.env.NEXT_DEPLOYMENT_ID + ":"; // see "cache keys" below

export default {
  async get(key, softTags) {
    const raw = await redis.getBuffer(prefix + "e:" + key);
    if (!raw) return undefined;
    const entry = decode(raw);                       // { value bytes, tags, timestamp, expire, ... }
    const expired = await this.getExpiration([...entry.tags, ...softTags]);
    if (expired > entry.timestamp) return undefined; // a tag was purged after it was written
    return { ...entry, value: toStream(entry.bytes) };
  },
  async set(key, pending) {
    const entry = await pending;
    const bytes = await readAll(entry.value);
    await redis.set(prefix + "e:" + key, encode(entry, bytes), { EX: entry.expire });
  },
  async refreshTags() {},                            // nothing local to refresh: Redis is the source
  async getExpiration(tags) {
    const times = await Promise.all(tags.map((t) => redis.hGet(prefix + "tags", t)));
    return Math.max(0, ...times.map(Number));
  },
  async updateTags(tags) {
    const now = Date.now();
    await Promise.all(tags.map((t) => redis.hSet(prefix + "tags", t, String(now))));
  },
};
§§§
In practice most teams use a maintained package (for example the §@neshca/cache-handler§ family or a platform handler) instead of writing this, but you must know what it has to do.

**Cache keys and deploys**
- A key includes the **build id** (and the function arguments). A rolling deploy therefore has two groups of containers with different build ids sharing one Redis: they will not read each other's entries by accident, but they will both write, so set an expiry (§EX§) on everything and prefix keys with a deployment id so old entries age out.
- Set §deploymentId§ / §NEXT_DEPLOYMENT_ID§ so all containers of **one** release agree on it; a random per-container build id would stop the cache from being shared at all.
- Build the image **once** and run it N times. Building per container gives different build ids.

**Other things you must decide**
- **Redis down:** the handler should fail open (treat as a miss and render) with a short timeout, never fail the request.
- **Size and cost:** a cache entry is a whole RSC payload; large pages mean large values and network time per read. Keep the small in-memory layer for the hottest entries if latency matters, and give Redis a memory limit with an eviction policy.
- **Race on writes:** two containers may both fill the same missing key; that is fine (last write wins) but it is one reason to use §cacheLife§ with revalidate rather than relying on a single writer.
- **Stampede:** after a purge every container asks the database at once; stale-while-revalidate (§revalidateTag(tag, "max")§) softens that.
- **Not everything is in this cache:** the browser Router Cache and a CDN in front are separate; a purge of Redis does not clear them.

**Real-time example (PrepHub)**
PrepHub's public pages are cached with tag §content§. When an editor saves an entry, the admin app calls the Server Action §revalidatePublicSite§, which calls §revalidateTag("content", ...)§. With one container that is enough. With two ECS tasks and the default handler, only the task that ran the action forgets, so half of the readers keep seeing the old article until the revalidate time passes. The fix is a Redis handler with the tag table in Redis (and the web app deployed from one image with a fixed deployment id).

**Common mistakes**
- Sharing the entries in Redis but keeping the tag-expiry timestamps in memory: purges still reach only one container.
- Configuring only §cacheHandler§ and expecting §"use cache"§ to use it (it needs §cacheHandlers§).
- Leaving §cacheMaxMemorySize§ at 50 MB and thinking Redis replaced it: the in-memory layer still exists unless you set §0§ or your handler is the only store.
- Different build ids per container (building inside each container), so nothing is shared.
- No expiry on Redis keys, so every deploy leaves old entries forever.
- Letting a Redis outage fail page renders.
- Forgetting the CDN or browser cache in front, and then thinking the purge "did not work".

**Follow-ups**
- Why can't sticky sessions replace a shared cache?
- Where does §revalidatePath§ store its information?
- What does §"use cache: remote"§ change compared to §"use cache"§?
- How would you test that a purge reaches all containers?

**One-line answer:** a shared Redis cache handler plus tag-expiry data stored in Redis, so every container reads and purges the same cache.`,
            ["Why do purges not reach other containers by default?", "What is the difference between cacheHandler and cacheHandlers?", "Why must the tag-expiry timestamps also be shared?", "Why must all containers share one build or deployment id?", "What should a handler do when Redis is down?"], ["how-caching-works-internally-nextjs-16", "cache-components-use-cache-directive", "cache-components-revalidatetag-updatetag-cachetag", "memory-growth-use-cache-16-3-0-to-16-3-4"]),
        ],
      },
    ],
  },
];
