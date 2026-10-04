/**
 * Demo content so the website has something to show. Idempotent: running it again updates the
 * same rows (matched by slug) and never duplicates. Remove the categories in the admin console
 * when you do not want them any more.
 *
 *   yarn db:seed:demo
 */
import { PrismaClient } from "@prisma/client";
import { backend } from "./seed-content/backend.js";
import { frontend } from "./seed-content/frontend.js";
import { infra } from "./seed-content/infra.js";
import type { CategoryDef } from "./seed-content/types.js";

const prisma = new PrismaClient();

const baseCatalog: CategoryDef[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    description: "The language of the web: core concepts, asynchronous behaviour and the questions interviewers love to ask.",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "The ideas behind the language, explained simply.",
        entries: [
          {
            slug: "closures",
            title: "Closures",
            summary: "A function that remembers the variables of the scope it was created in.",
            tags: ["Closures", "Scope"],
            related: ["what-is-a-closure"],
            meta: { readingMinutes: 4 },
            body: `A **closure** is a function bundled together with the variables from the place where it was defined.

\`\`\`js
function counter() {
  let count = 0;            // lives on after counter() returns
  return () => ++count;     // the inner function "closes over" count
}

const next = counter();
next(); // 1
next(); // 2
\`\`\`

## Why it matters

- It gives you **private state** without classes.
- It powers callbacks, event handlers, memoization and the React hooks you use every day.
- It is also the source of the classic loop bug: every callback shares the *same* variable when you use \`var\`.`,
          },
          {
            slug: "the-event-loop",
            title: "The event loop",
            summary: "How a single-threaded language handles many things at once.",
            tags: ["Event Loop", "Async"],
            related: ["explain-the-event-loop"],
            meta: { readingMinutes: 6 },
            body: `JavaScript runs one piece of code at a time on the **call stack**. Everything that waits (timers, network, files) is handed to the environment, and when it finishes its callback is queued.

1. Run the code on the call stack until it is empty.
2. Run **all** microtasks (promise callbacks, \`queueMicrotask\`).
3. Run **one** macrotask (\`setTimeout\`, I/O), then go back to step 2.

\`\`\`js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");
// A D C B
\`\`\`

Microtasks always run before the next macrotask, which is why \`C\` beats \`B\`.`,
          },
        ],
      },
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Questions you are likely to be asked, with answers you can say out loud.",
        entries: [
          {
            slug: "what-is-a-closure",
            title: "What is a closure, and where would you use one?",
            summary: "A function plus the scope it was created in.",
            difficulty: "MEDIUM",
            tags: ["Closures", "Scope"],
            related: ["closures", "var-let-const"],
            meta: { followUps: ["Can closures cause memory leaks?", "What does the classic loop-with-var bug look like?"] },
            body: `**Short answer:** a closure is a function that keeps access to the variables of the scope where it was created, even after that scope has finished.

**Where I would use it**

- Private state (a counter, a cache) without exposing it.
- Callbacks and event handlers that need context.
- Partial application and memoization.

**Watch out for:** holding a reference to something big keeps it alive, and \`var\` in a loop makes all callbacks share one variable (use \`let\`).`,
          },
          {
            slug: "explain-the-event-loop",
            title: "Explain the event loop",
            summary: "Call stack, microtasks and macrotasks, in the order they run.",
            difficulty: "HARD",
            tags: ["Event Loop", "Async"],
            related: ["the-event-loop", "promises-vs-async-await"],
            meta: { followUps: ["Microtask vs macrotask?", "What happens if a microtask keeps queueing microtasks?"] },
            body: `JavaScript has one call stack. When it is empty the event loop first drains the **microtask queue** (promises), then takes one **macrotask** (timers, I/O) and repeats.

So a resolved promise callback always runs before a \`setTimeout(…, 0)\`.

> Follow-up to expect: *what happens if a microtask schedules another microtask forever?* The macrotask queue starves and the page freezes.`,
          },
          {
            slug: "var-let-const",
            title: "var vs let vs const",
            summary: "Scope, hoisting and reassignment.",
            difficulty: "EASY",
            tags: ["Scope"],
            related: ["what-is-a-closure"],
            body: `| | \`var\` | \`let\` | \`const\` |
|---|---|---|---|
| Scope | function | block | block |
| Reassign | yes | yes | no |
| Hoisted value | \`undefined\` | in the *temporal dead zone* | in the *temporal dead zone* |

Use \`const\` by default, \`let\` when you must reassign, and avoid \`var\`.`,
          },
          {
            slug: "promises-vs-async-await",
            title: "Promises vs async/await",
            summary: "Same mechanism, nicer syntax.",
            difficulty: "MEDIUM",
            tags: ["Promises", "Async"],
            related: ["explain-the-event-loop"],
            body: `\`async/await\` is syntax on top of promises. An \`async\` function always returns a promise, and \`await\` pauses *that function* (not the thread) until the promise settles.

\`\`\`js
async function load() {
  try {
    const res = await fetch("/api/data");
    return await res.json();
  } catch (err) {
    // one place for network and parsing errors
  }
}
\`\`\`

Run independent work in parallel with \`Promise.all\`, not with a chain of \`await\`s.`,
          },
        ],
      },
      {
        slug: "real-world-examples",
        name: "Real-world Examples",
        kind: "EXAMPLE",
        description: "Where these ideas show up in real projects.",
        entries: [
          {
            slug: "debounce-a-search-box",
            title: "Debouncing a search box",
            summary: "Wait until the user stops typing before calling the API.",
            tags: ["Closures", "Performance"],
            related: ["closures"],
            meta: { scenario: "A search field that calls the server on every keystroke", language: "typescript" },
            body: `Calling the server for every keystroke wastes requests. A **debounce** waits until typing pauses. It is a closure: the timer id lives in the outer function.

\`\`\`ts
function debounce<T extends unknown[]>(fn: (...args: T) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: T) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
\`\`\``,
          },
        ],
      },
    ],
  },
  {
    slug: "node-js",
    name: "Node.js",
    description: "Server-side JavaScript: the runtime, streams, performance and building APIs.",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "How Node.js works under the hood.",
        entries: [
          {
            slug: "streams",
            title: "Streams",
            summary: "Process data piece by piece instead of loading it all.",
            tags: ["Performance", "Streams"],
            related: ["blocking-the-event-loop"],
            meta: { readingMinutes: 5 },
            body: `A **stream** handles data in chunks. Reading a 2 GB file with \`readFile\` needs 2 GB of memory; with a stream you only hold one chunk at a time.

\`\`\`js
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";

await pipeline(createReadStream("big.csv"), transform, createWriteStream("out.csv"));
\`\`\`

\`pipeline\` also handles **backpressure** (a slow writer slows the reader) and cleans up on errors.`,
          },
        ],
      },
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Node.js questions with practical answers.",
        entries: [
          {
            slug: "blocking-the-event-loop",
            title: "What does it mean to block the event loop, and how do you avoid it?",
            summary: "One slow synchronous task freezes every request.",
            difficulty: "HARD",
            tags: ["Event Loop", "Performance"],
            related: ["explain-the-event-loop", "streams"],
            meta: { followUps: ["How do you spot it in production?", "Worker threads or a queue?"] },
            body: `Node runs your JavaScript on **one thread**. If a request handler does heavy synchronous work (a big \`JSON.parse\`, a CPU-bound loop, \`readFileSync\`), no other request is served until it finishes.

**Avoid it by**

- using async APIs for I/O,
- streaming large payloads,
- moving CPU work to **worker threads** or a job queue,
- measuring event-loop lag (\`perf_hooks.monitorEventLoopDelay\`).`,
          },
          {
            slug: "nexttick-vs-setimmediate",
            title: "process.nextTick vs setImmediate",
            summary: "Two ways to run something soon, at different moments.",
            difficulty: "MEDIUM",
            tags: ["Event Loop", "Async"],
            related: ["the-event-loop"],
            body: `- \`process.nextTick\` runs **right after the current operation**, before the event loop continues (even before promise callbacks).
- \`setImmediate\` runs in the **check phase** of the next loop iteration, after I/O callbacks.

Overusing \`nextTick\` can starve I/O, so prefer \`setImmediate\` or \`queueMicrotask\`.`,
          },
          {
            slug: "access-and-refresh-tokens",
            title: "Why use both an access token and a refresh token?",
            summary: "A short-lived credential everywhere, a long-lived one almost nowhere.",
            difficulty: "MEDIUM",
            tags: ["JWT", "Security"],
            meta: { followUps: ["Where do you store them?", "What is refresh-token rotation?"] },
            body: `The **access token** (a JWT, ~15 minutes) is sent on every request, so it is exposed often; keeping it short-lived limits the damage if it leaks. The **refresh token** is long-lived but only sent to the auth endpoints and stored hashed on the server, so it can be **revoked** and **rotated**.

Store both in **httpOnly cookies**, not \`localStorage\`, so scripts cannot read them.`,
          },
        ],
      },
      {
        slug: "real-world-examples",
        name: "Real-world Examples",
        kind: "EXAMPLE",
        description: "Patterns used in production Node services.",
        entries: [
          {
            slug: "graceful-shutdown",
            title: "Graceful shutdown",
            summary: "Finish in-flight requests before the process exits.",
            tags: ["Performance", "Operations"],
            meta: { scenario: "Deploying a new version without dropping requests", language: "typescript" },
            body: `When a deploy sends \`SIGTERM\`, stop accepting new connections, let running requests finish, close the database, then exit.

\`\`\`ts
process.on("SIGTERM", () => {
  server.close(async () => {
    await db.disconnect();
    process.exit(0);
  });
});
\`\`\``,
          },
        ],
      },
    ],
  },
  {
    slug: "react",
    name: "React",
    description: "Components, hooks, rendering and the questions that come with them.",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "React interview questions.",
        entries: [
          {
            slug: "useeffect-cleanup",
            title: "What is the cleanup function in useEffect for?",
            summary: "Undo what the effect started, before it runs again or the component unmounts.",
            difficulty: "MEDIUM",
            tags: ["Hooks", "Async"],
            related: ["keys-in-lists"],
            meta: { followUps: ["Why do effects run twice in development?", "How do you cancel a fetch?"] },
            body: `The function an effect returns runs **before the effect runs again** and **when the component unmounts**. Use it to remove listeners, clear timers and abort requests.

\`\`\`tsx
useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal }).then(setData);
  return () => controller.abort(); // cleanup
}, [url]);
\`\`\`

Without it you get leaks and "set state on an unmounted component" races.`,
          },
          {
            slug: "keys-in-lists",
            title: "Why do list items need a key?",
            summary: "Keys let React match old and new items.",
            difficulty: "EASY",
            tags: ["Hooks", "Rendering"],
            related: ["useeffect-cleanup"],
            body: `A **key** is how React recognises which item is which between renders. With stable keys React reorders existing DOM nodes and keeps their state; with array indexes (or no key) it can reuse the wrong component and show wrong input values.

Use a stable id from your data, not the index, unless the list never reorders.`,
          },
          {
            slug: "memo-usememo-usecallback",
            title: "React.memo, useMemo and useCallback: when do they help?",
            summary: "Skipping work, only when it is actually expensive.",
            difficulty: "HARD",
            tags: ["Performance", "Rendering"],
            body: `- \`React.memo\` skips re-rendering a component when its props are shallow-equal.
- \`useMemo\` caches an expensive **value**.
- \`useCallback\` keeps a **function identity** stable (useful when passing it to a memoized child).

They are not free. Measure first; most components do not need them.`,
          },
        ],
      },
    ],
  },
  {
    slug: "next-js",
    name: "Next.js",
    description: "Rendering strategies, Server Components and the App Router.",
    sections: [
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Next.js interview questions.",
        entries: [
          {
            slug: "ssr-ssg-isr",
            title: "SSR vs SSG vs ISR: what is the difference?",
            summary: "When the HTML is produced: per request, at build time, or refreshed in the background.",
            difficulty: "MEDIUM",
            tags: ["Rendering", "Caching", "Next.js"],
            related: ["server-vs-client-components"],
            meta: { followUps: ["How do you revalidate on demand?", "Which fits a blog, which a dashboard?"] },
            body: `- **SSR** renders on **every request**: always fresh, but slower and uncacheable by default.
- **SSG** renders **once at build time**: fastest, but stale until the next build.
- **ISR** is SSG that is **refreshed in the background** after a time (\`revalidate: 60\`) or **on demand** (\`revalidateTag\`).

A content site like this one uses ISR: pages are static and fast, and they update seconds after an editor publishes.`,
          },
          {
            slug: "server-vs-client-components",
            title: "Server Components vs Client Components",
            summary: "Where code runs, and what it can do.",
            difficulty: "MEDIUM",
            tags: ["Rendering", "Next.js", "Hooks"],
            related: ["ssr-ssg-isr"],
            body: `**Server Components** (the default) run only on the server: they can read the database or call an API directly, and their code is never sent to the browser. **Client Components** (\`"use client"\`) run in the browser too and can use state, effects and event handlers.

Keep as much as possible on the server, and push \`"use client"\` down to the small interactive parts.`,
          },
        ],
      },
    ],
  },
];

/** Joins the base catalog with the extra topic files: same category/section slug = entries are appended. */
function mergeCatalog(parts: CategoryDef[][]): CategoryDef[] {
  const categories = new Map<string, CategoryDef>();
  for (const category of parts.flat()) {
    const existing = categories.get(category.slug);
    if (!existing) {
      categories.set(category.slug, { ...category, sections: category.sections.map((sec) => ({ ...sec, entries: [...sec.entries] })) });
      continue;
    }
    if (category.description && !existing.description) existing.description = category.description;
    for (const section of category.sections) {
      const target = existing.sections.find((x) => x.slug === section.slug);
      if (target) target.entries.push(...section.entries);
      else existing.sections.push({ ...section, entries: [...section.entries] });
    }
  }
  return [...categories.values()];
}

const catalog = mergeCatalog([baseCatalog, frontend, backend, infra]);

async function main() {
  const entryIds = new Map<string, string>();
  const links: { slug: string; related: string[] }[] = [];
  let categoryOrder = 0;

  for (const category of catalog) {
    const cat = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description, status: "PUBLISHED", visibility: "PUBLIC", order: categoryOrder },
      create: { slug: category.slug, name: category.name, description: category.description, status: "PUBLISHED", visibility: "PUBLIC", order: categoryOrder },
    });
    categoryOrder += 1;

    let sectionOrder = 0;
    for (const section of category.sections) {
      const sec = await prisma.section.upsert({
        where: { categoryId_slug: { categoryId: cat.id, slug: section.slug } },
        update: { name: section.name, description: section.description, kind: section.kind, status: "PUBLISHED", order: sectionOrder },
        create: { categoryId: cat.id, slug: section.slug, name: section.name, description: section.description, kind: section.kind, status: "PUBLISHED", order: sectionOrder },
      });
      sectionOrder += 1;

      let entryOrder = 0;
      for (const entry of section.entries) {
        const data = {
          kind: section.kind,
          title: entry.title,
          summary: entry.summary,
          body: entry.body,
          difficulty: entry.difficulty ?? null,
          meta: entry.meta ?? undefined,
          status: "PUBLISHED" as const,
          order: entryOrder,
        };
        const existing = await prisma.entry.findUnique({ where: { sectionId_slug: { sectionId: sec.id, slug: entry.slug } } });
        const row = await prisma.entry.upsert({
          where: { sectionId_slug: { sectionId: sec.id, slug: entry.slug } },
          update: { ...data, publishedAt: existing?.publishedAt ?? new Date() },
          create: { ...data, sectionId: sec.id, slug: entry.slug, publishedAt: new Date() },
        });
        // Tags: clear, then attach (creating the ones that do not exist yet).
        await prisma.entry.update({ where: { id: row.id }, data: { tags: { set: [] } } });
        await prisma.entry.update({
          where: { id: row.id },
          data: {
            tags: {
              connectOrCreate: entry.tags.map((name) => ({
                where: { slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") },
                create: { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") },
              })),
            },
          },
        });
        entryIds.set(entry.slug, row.id);
        if (entry.related) links.push({ slug: entry.slug, related: entry.related });
        entryOrder += 1;
      }
    }
  }

  // Related links need every entry to exist first.
  for (const link of links) {
    const id = entryIds.get(link.slug);
    if (!id) continue;
    const ids = link.related.map((slug) => entryIds.get(slug)).filter((x): x is string => Boolean(x));
    await prisma.entry.update({ where: { id }, data: { related: { set: ids.map((rid) => ({ id: rid })) } } });
  }

  console.log("Demo content ready:", {
    categories: await prisma.category.count(),
    sections: await prisma.section.count(),
    entries: await prisma.entry.count(),
    tags: await prisma.tag.count(),
  });
}

main()
  .catch((err) => {
    console.error("Demo seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
