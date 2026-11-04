/**
 * Demo content so the website has something to show. Idempotent: running it again updates the
 * same rows (matched by slug) and never duplicates. Remove the categories in the admin console
 * when you do not want them any more.
 *
 *   yarn db:seed:demo
 */
import { PrismaClient } from "@prisma/client";
import { backend } from "./seed-content/backend.js";
import { jsInterview } from "./seed-content/js-interview.js";
import { tsInterview } from "./seed-content/ts-interview.js";
import { dbInterview } from "./seed-content/db-interview.js";
import { devopsInterview } from "./seed-content/devops-interview.js";
import { projectInterview } from "./seed-content/project-interview.js";
import { codingInterview } from "./seed-content/coding-interview.js";
import { dsa } from "./seed-content/dsa.js";
import { nodeBasics } from "./seed-content/node-basics.js";
import { nodeInterview } from "./seed-content/node-interview.js";
import { authInterview } from "./seed-content/auth-interview.js";
import { authBasics } from "./seed-content/auth-basics.js";
import { awsBasics } from "./seed-content/aws-basics.js";
import { cacheBasics } from "./seed-content/cache-basics.js";
import { dockerBasics } from "./seed-content/docker-basics.js";
import { jsBasics } from "./seed-content/js-basics.js";
import { nextBasics } from "./seed-content/next-basics.js";
import { nextRoadmap } from "./seed-content/next-roadmap.js";
import { nextLearningPath } from "./seed-content/next-learning-path.js";
import { nextExamples } from "./seed-content/next-examples.js";
import { nextIssues } from "./seed-content/next-issues.js";
import { nextQuestions } from "./seed-content/next-questions.js";
import { reactBasics } from "./seed-content/react-basics.js";
import { reactInterview } from "./seed-content/react-interview.js";
import { restBasics } from "./seed-content/rest-basics.js";
import { nodeConcepts } from "./seed-content/node-concepts.js";
import { infra } from "./seed-content/infra.js";
import { retiredEntries, retiredEntryTags } from "./seed-content/retired.js";
import { categoryTags, retiredSections, retiredTagSlugs, sectionTags, standaloneQuestionSections } from "./seed-content/topics.js";
import type { CategoryDef, SectionDef } from "./seed-content/types.js";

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
    sections: [],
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
      const folded = section.kind === "QUESTION" && section.slug !== QUESTIONS_SLUG && !standaloneQuestionSections.has(`${category.slug}/${section.slug}`);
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
  // Concepts first, then questions (Interview Questions before any standalone question section), then examples.
  const rank: Record<string, number> = { CONCEPT: 0, QUESTION: 1, EXAMPLE: 2 };
  const sectionRank = (s: SectionDef) => rank[s.kind] + (s.kind === "QUESTION" && s.slug !== QUESTIONS_SLUG ? 0.5 : 0);
  for (const category of categories.values()) category.sections.sort((x, y) => sectionRank(x) - sectionRank(y));
  // Topic order on the home page does not depend on which source file mentions a topic first.
  const order = ["javascript", "typescript", "node-js", "react", "next-js", "rest-apis", "jwt-authentication", "databases", "caching-redis", "aws-queues-cron", "docker-configs", "project-scenarios", "dsa", "coding-round"];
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

const catalog = mergeCatalog([jsBasics, nodeBasics, nodeInterview, authInterview, reactBasics, reactInterview, tsInterview, dbInterview, devopsInterview, projectInterview, codingInterview, dsa, nextRoadmap, nextLearningPath, nextExamples, nextIssues, nextBasics, nextQuestions, restBasics, authBasics, cacheBasics, awsBasics, dockerBasics, baseCatalog, jsInterview, backend, nodeConcepts, infra]);

async function main() {
  const entryIds = new Map<string, string>();
  const ownedKeys = new Set<string>();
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
        ownedKeys.add(`${category.slug}/${section.slug}/${entry.slug}`);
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

  // Replaced interview questions: delete them by slug (the seed only upserts), unless the catalog still contains them.
  for (const [sectionKey, slugs] of Object.entries(retiredEntries)) {
    const [categorySlug, sectionSlug] = sectionKey.split("/");
    const cat = await prisma.category.findUnique({ where: { slug: categorySlug } });
    if (!cat) continue;
    const sec = await prisma.section.findUnique({ where: { categoryId_slug: { categoryId: cat.id, slug: sectionSlug } } });
    if (!sec) continue;
    const doomed = slugs.filter((slug) => !ownedKeys.has(`${sectionKey}/${slug}`));
    if (doomed.length > 0) await prisma.entry.deleteMany({ where: { sectionId: sec.id, slug: { in: doomed } } });
  }
  await prisma.tag.deleteMany({ where: { slug: { in: retiredEntryTags }, entries: { none: {} } } });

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
