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
import { nodeBasics } from "./seed-content/node-basics.js";
import { nodeQuestions } from "./seed-content/node-questions.js";
import { authBasics } from "./seed-content/auth-basics.js";
import { awsBasics } from "./seed-content/aws-basics.js";
import { cacheBasics } from "./seed-content/cache-basics.js";
import { dockerBasics } from "./seed-content/docker-basics.js";
import { jsBasics } from "./seed-content/js-basics.js";
import { nextBasics } from "./seed-content/next-basics.js";
import { nextRoadmap } from "./seed-content/next-roadmap.js";
import { nextLearningPath } from "./seed-content/next-learning-path.js";
import { nextExamples } from "./seed-content/next-examples.js";
import { nextQuestions } from "./seed-content/next-questions.js";
import { reactBasics } from "./seed-content/react-basics.js";
import { reactQuestions } from "./seed-content/react-questions.js";
import { restBasics } from "./seed-content/rest-basics.js";
import { nodeConcepts } from "./seed-content/node-concepts.js";
import { infra } from "./seed-content/infra.js";
import { categoryTags, retiredSections, retiredTagSlugs, sectionTags } from "./seed-content/topics.js";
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
        ],
      },
      {
        slug: "interview-questions",
        name: "Interview Questions",
        kind: "QUESTION",
        description: "Node.js questions with practical answers.",
        entries: [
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
        ],
      },
    ],
  },
  {
    slug: "next-js",
    name: "Next.js",
    description: "Rendering strategies, Server Components and the App Router.",
    sections: [],
  },
];

/**
 * Joins the base catalog with the extra topic files. Every topic ends up with the same three kinds of
 * section: Concepts, Interview Questions and Real-world Examples. A themed question group in the
 * source files (Event Loop, Redis, Docker ...) is folded into "Interview Questions" and keeps its
 * theme as a tag, so readers filter by tag instead of seeing extra sections.
 */
function mergeCatalog(parts: CategoryDef[][]): CategoryDef[] {
  const categories = new Map<string, CategoryDef>();
  for (const category of parts.flat()) {
    let target = categories.get(category.slug);
    if (!target) {
      target = { ...category, sections: [] };
      categories.set(category.slug, target);
    }
    if (category.description && !target.description) target.description = category.description;

    for (const section of category.sections) {
      const folded = section.kind === "QUESTION" && section.slug !== QUESTIONS_SLUG;
      const slug = folded ? QUESTIONS_SLUG : section.slug;
      let dest = target.sections.find((x) => x.slug === slug);
      if (!dest) {
        dest = folded
          ? { slug, name: "Interview Questions", kind: "QUESTION", description: `${category.name} questions with practical answers.`, entries: [] }
          : { ...section, entries: [] };
        target.sections.push(dest);
      }
      const theme = sectionTags[`${category.slug}/${section.slug}`];
      for (const entry of section.entries) {
        dest.entries.push(folded && theme ? { ...entry, tags: [...entry.tags, theme], meta: { ...entry.meta, group: theme } } : entry);
      }
    }
  }
  // Concepts first, then questions, then examples.
  const rank: Record<string, number> = { CONCEPT: 0, QUESTION: 1, EXAMPLE: 2 };
  for (const category of categories.values()) category.sections.sort((x, y) => rank[x.kind] - rank[y.kind]);
  // Topic order on the home page does not depend on which source file mentions a topic first.
  const order = ["javascript", "node-js", "react", "next-js", "rest-apis", "jwt-authentication", "caching-redis", "aws-queues-cron", "docker-configs"];
  const rankOf = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
  return [...categories.values()].sort((x, y) => rankOf(x.slug) - rankOf(y.slug));
}

const QUESTIONS_SLUG = "interview-questions";

/** The entry's own tags plus its topic tag(s), without duplicates (case-insensitive). */
function topicTags(categorySlug: string, own: string[]): string[] {
  const all = [...own, categoryTags[categorySlug]].filter((t): t is string => Boolean(t));
  const seen = new Set<string>();
  return all.filter((t) => !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));
}

const catalog = mergeCatalog([jsBasics, nodeBasics, nodeQuestions, reactBasics, reactQuestions, nextRoadmap, nextLearningPath, nextExamples, nextBasics, nextQuestions, restBasics, authBasics, cacheBasics, awsBasics, dockerBasics, baseCatalog, frontend, backend, nodeConcepts, infra]);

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
              connectOrCreate: topicTags(category.slug, entry.tags).map((name) => ({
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

  // Sections an earlier version of this seed created, now folded into "Interview Questions".
  // Their entries were re-created there, so remove the old copies (only if they are all ours).
  const known = new Set([...entryIds.keys()]);
  for (const [categorySlug, sectionSlugs] of Object.entries(retiredSections)) {
    const cat = await prisma.category.findUnique({ where: { slug: categorySlug } });
    if (!cat) continue;
    for (const sectionSlug of sectionSlugs) {
      const sec = await prisma.section.findUnique({ where: { categoryId_slug: { categoryId: cat.id, slug: sectionSlug } }, include: { entries: { select: { id: true, slug: true } } } });
      if (!sec) continue;
      if (sec.entries.some((e) => !known.has(e.slug))) {
        console.warn(`Kept section ${categorySlug}/${sectionSlug}: it has entries this seed does not own.`);
        continue;
      }
      await prisma.entry.deleteMany({ where: { sectionId: sec.id } });
      await prisma.section.delete({ where: { id: sec.id } });
    }
  }

  // Tags this seed no longer uses (replaced by a topic tag): drop them when nothing else uses them.
  await prisma.tag.deleteMany({ where: { slug: { in: retiredTagSlugs }, entries: { none: {} } } });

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
