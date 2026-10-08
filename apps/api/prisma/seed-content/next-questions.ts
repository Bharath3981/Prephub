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

**When you will still meet the Pages Router:** many existing company codebases are on it, and it is still supported. New projects should start with the App Router.

**Interview tips**
- Do not say the Pages Router is "deprecated". It is supported; the App Router is simply the recommended direction.
- Name the biggest conceptual change: **components are Server Components by default**.
- For "how would you migrate?": move gradually, start with a new route in §app/§, keep shared logic in plain modules, convert data functions to async components, then replace §_app§ with layouts.

**One-line answer:** Pages Router is file-based with client components and per-page data functions; App Router is folder-based with Server Components by default, nested persistent layouts, streaming and Server Actions, and it ships less JavaScript.`,
            ["In the Pages Router, which function fetches data on every request, and what do you use in the App Router instead?", "Why does the App Router send less JavaScript to the browser?", "Where would you put a sidebar that must stay on screen between pages in each router?", "How would you migrate a Pages Router app to the App Router gradually?", "What happens if the same URL exists in both pages/ and app/?"], ["layout-children-prop-how-passed", "layouts-and-templates"]),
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

**Related terms:** **CSR** builds content in the browser; **hydration** only revives server-rendered HTML.`,
            ["Why can a button be visible but unresponsive?", "How does hydration relate to prefetching?", "Do Server Components hydrate?"], ["lab-server-vs-client-and-hydration"]),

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
        ],
      },
    ],
  },
];
