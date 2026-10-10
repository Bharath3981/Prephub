import { md, type CategoryDef, type EntryDef } from "./types.js";

/**
 * Next.js Issues: a trivia-style list of real framework bugs. One entry per issue, always with the same facts:
 * which versions are affected, which version fixed it, what the symptom is, why it happens and how to detect it.
 * Add a new issue by calling `issue({...})` below; the "At a glance" table is generated from the fields, so every
 * entry has the same shape. Write only what was verified (code, measurements, release notes) and say what was not.
 */
interface Issue {
  slug: string;
  /** A trivia question: "Which versions ... and which version fixed it?" */
  title: string;
  summary: string;
  /** The side-panel heading, for example "Memory and caching". */
  area: string;
  tags: string[];
  /** Two sentences you can say out loud. */
  interviewAnswer: string;
  /** Versions where it happens. */
  affected: string;
  /** Version that fixed it, or "Not fixed yet". */
  fixedIn: string;
  status: "Fixed" | "Open" | "Closed without a visible fix" | "Unconfirmed";
  /** When it happens (config, mode, code pattern). */
  conditions: string;
  /** What you see. */
  symptom: string;
  /** Why it happens. */
  cause: string;
  /** What changed in the fixed version, or what you must do. */
  fix: string;
  /** What to do while you cannot upgrade. */
  workaround: string;
  /** How to confirm you are hitting it. */
  detect: string;
  /** Free markdown: measurements, code, lessons. */
  details: string;
  /** Trivia: [question, answer] pairs. */
  trivia: [string, string][];
  /** [label, url] */
  sources: [string, string][];
  related?: string[];
}

const issue = (i: Issue): EntryDef => ({
  slug: i.slug,
  title: i.title,
  summary: i.summary,
  tags: ["Next.js Issues", ...i.tags],
  related: i.related,
  meta: { group: i.area, scenario: i.symptom },
  body: md(
    [
      `**Interview answer:** ${i.interviewAnswer}`,
      "",
      "**At a glance**",
      "| Fact | Detail |",
      "|---|---|",
      `| **Affected versions** | ${i.affected} |`,
      `| **Fixed in** | ${i.fixedIn} |`,
      `| **Status** | ${i.status} |`,
      `| **When it happens** | ${i.conditions} |`,
      `| **Symptom** | ${i.symptom} |`,
      `| **Root cause** | ${i.cause} |`,
      `| **The fix** | ${i.fix} |`,
      `| **Workaround until you upgrade** | ${i.workaround} |`,
      `| **How to confirm it** | ${i.detect} |`,
      "",
      "**Details**",
      "",
      i.details.trim(),
      "",
      "**Trivia: can you answer these?**",
      ...i.trivia.map(([question, answer]) => `- **${question}** ${answer}`),
      "",
      "**Sources**",
      ...i.sources.map(([label, url]) => `- [${label}](${url})`),
    ].join("\n"),
  ),
});

export const nextIssues: CategoryDef[] = [
  {
    slug: "next-js",
    name: "Next.js",
    description: "",
    sections: [
      {
        slug: "nextjs-issues",
        name: "Next.js Issues",
        kind: "EXAMPLE",
        description: "Real Next.js bugs, one per entry: what the issue is, which versions are affected and in which version it was fixed.",
        entries: [
          issue({
            slug: "memory-growth-use-cache-16-3-0-to-16-3-4",
            title: "Which Next.js versions leaked memory with cacheComponents, and in which version was it fixed?",
            summary: "Next.js 16.3.0 to 16.3.4 kept about 2 MB per request in memory when cacheComponents was on; fixed in 16.3.5.",
            area: "Memory and caching",
            tags: ["Memory", "Caching", "Cache Components", "Production"],
            interviewAnswer:
              "Next.js 16.3.0 to 16.3.4 leaked about 2 MB of memory on every request when §cacheComponents: true§ was on, so a container's memory kept growing until it was killed and restarted; it was fixed in 16.3.5. The cause was a combined abort signal created for each §\"use cache\"§ fill that was never released, because the render's own signal had been dropped from the list.",
            affected: "**16.3.0, 16.3.1, 16.3.2, 16.3.3, 16.3.4** (16.2.x is not affected)",
            fixedIn: "**16.3.5** (released 2026-09-11). The fix is also in 16.3.6, 16.3.7, 16.3.8 and 16.4.0.",
            status: "Fixed",
            conditions: "§cacheComponents: true§, a production server, and a §\"use cache\"§ fill that runs while the request is dynamic (for example a page with a §<Suspense>§ boundary that reads §headers()§, or a background refresh of a §cacheLife§ entry).",
            symptom: "Memory grows with every request or navigation (every §<Link>§ click is a server request) until the container runs out of memory. On ECS the task is killed and restarted, the memory resets, and the climb starts again.",
            cause:
              "In §use-cache-wrapper.js§ each fill builds §AbortSignal.any([...])§. In 16.2.12 the list included the render's §renderSignal§, so when the render ended the combined signal was released. In 16.3.0 to 16.3.4 §renderSignal§ was removed, so on the normal path nothing aborted it. Node keeps unreleased combined signals alive, and React's listener on it pins the whole request scope (request, response, rendered HTML, stack frames).",
            fix: "In 16.3.5, after the fill finishes, the code aborts its own controller to release React's listener: §if (dynamicAccessAbortSignal) { timeoutAbortController.abort(); }§ (comment in the code: \"Release React's listener from the composite signal\").",
            workaround: "Upgrade to 16.3.5 or later (16.4.0 is the current stable release). If you cannot: set §NODE_OPTIONS=--max-old-space-size§ below the container limit so V8 fails predictably, monitor memory, and restart tasks gracefully before the limit.",
            detect: "Run production with §--expose-gc§, force a garbage collection and read §process.memoryUsage()§ every N requests with distinct URLs. A leak shows heap after GC rising in a straight line; normal cache warm-up flattens out. Raw RSS alone is misleading.",
            details: `
**Measured in a reproduction** (isolated app: §cacheComponents: true§, a §"use cache"§ function returning about 565 KB per slug, a Suspense boundary reading §headers()§, 300 distinct slugs, heap read after forced GC):

| Next.js | After 50 slugs | After 150 | After 300 | Trend |
|---|---|---|---|---|
| 16.3.4 | 116 MB | 295 MB | **563 MB** (plus 175 MB of buffers) | Straight line, about 2.4 MB per request |
| 16.3.5 | 89 MB | 143 MB | **144 MB** | Flat once the 50 MB cache is full |
| 16.4.0 | 29 MB | 31 MB | **33 MB** | Flat |

**How the exact fix version was found:** the published §dist/server/use-cache/use-cache-wrapper.js§ of every release from 16.2.12 to 16.4.0 was compared. The release step appears first in 16.3.5.

**Reported by others:** a user measured about 84 to 150 MB per hour in production with a heap out-of-memory every 18.5 hours on 16.3.2, and another measured about 2 MiB per request on 16.3.0 to 16.3.3. Both reports are closed, with no maintainer comment visible on the issue pages, so the diagnosis above is the reporters' reading, which the code comparison and the measurements agree with.

**Lessons**
- Measure memory after a forced garbage collection, not raw RSS.
- Pin the framework version and read release notes when behaviour changes after a minor upgrade.
- A request-per-navigation framework turns any per-request leak into a per-click leak.

**Related open issues (not fixed by this):** the default §"use cache"§ handler can hold far more memory than §cacheMaxMemorySize§ because small entries pin whole Buffer pool slabs (worse on Node 26); memory can also grow with nested §"use cache"§ depth and many distinct cache keys.`,
            trivia: [
              ["Which versions are affected?", "16.3.0 to 16.3.4, with §cacheComponents: true§ in production."],
              ["Which version fixed it?", "16.3.5."],
              ["How much memory leaked per request?", "About 2 to 2.4 MB (measured 2.4 MB in the reproduction)."],
              ["Which file contained the bug?", "§dist/server/use-cache/use-cache-wrapper.js§."],
              ["Why does every navigation leak?", "A §<Link>§ navigation is a request to the server, so any per-request leak grows per click."],
              ["Was it a bug in application code?", "No. It was a framework bug; the same app was flat on 16.3.5 and 16.4.0."],
            ],
            sources: [
              ["vercel/next.js issue 97938: leaks ~2 MiB per request with cacheComponents", "https://github.com/vercel/next.js/issues/97938"],
              ["vercel/next.js issue 97776: use cache fill composites never released", "https://github.com/vercel/next.js/issues/97776"],
              ["vercel/next.js issue 97424: memory grows with nested use cache and distinct keys", "https://github.com/vercel/next.js/issues/97424"],
              ["vercel/next.js issue 99848: default handler memory above cacheMaxMemorySize", "https://github.com/vercel/next.js/issues/99848"],
              ["cacheMaxMemorySize (Next.js docs)", "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheMaxMemorySize"],
            ],
            related: ["cache-components-use-cache-directive", "cache-components-debugging", "nextjs-page-showing-stale-data-debugging"],
          }),
        ],
      },
    ],
  },
];
