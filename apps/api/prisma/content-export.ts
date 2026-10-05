/**
 * Saves the CONTENT of the database (categories, sections, entries, tags, site settings) as readable
 * JSON files in prisma/data/, so a new database can be filled with `yarn db:import`.
 *
 *   yarn db:export            write prisma/data/*
 *   yarn db:export --dir ./x  write somewhere else
 *
 * What is NOT exported on purpose: users and password hashes, sessions and tokens, the audit log.
 * Those are runtime data (or secrets) and must not live in git. Timestamps (createdAt/updatedAt) are
 * left out too, so exporting twice without changes produces identical files.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));
const dirFlag = process.argv.indexOf("--dir");
const outDir = path.resolve(dirFlag > -1 ? process.argv[dirFlag + 1]! : path.join(here, "data"));

const write = (file: string, data: unknown) => writeFile(path.join(outDir, file), JSON.stringify(data, null, 2) + "\n", "utf8");

async function main() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { slug: "asc" }],
    include: {
      sections: {
        orderBy: [{ order: "asc" }, { slug: "asc" }],
        include: {
          entries: {
            orderBy: [{ order: "asc" }, { slug: "asc" }],
            include: {
              tags: { select: { name: true }, orderBy: { name: "asc" } },
              related: { select: { slug: true, section: { select: { slug: true, category: { select: { slug: true } } } } } },
            },
          },
        },
      },
    },
  });

  await mkdir(path.join(outDir, "categories"), { recursive: true });
  // Remove files of categories that no longer exist, so the folder always mirrors the database.
  for (const f of await readdir(path.join(outDir, "categories"))) await rm(path.join(outDir, "categories", f));

  let entryCount = 0;
  for (const c of categories) {
    const doc = {
      slug: c.slug,
      name: c.name,
      description: c.description,
      status: c.status,
      visibility: c.visibility,
      order: c.order,
      sections: c.sections.map((s) => ({
        slug: s.slug,
        name: s.name,
        description: s.description,
        kind: s.kind,
        status: s.status,
        order: s.order,
        entries: s.entries.map((e) => {
          entryCount += 1;
          return {
            slug: e.slug,
            kind: e.kind,
            title: e.title,
            summary: e.summary,
            body: e.body,
            difficulty: e.difficulty,
            meta: e.meta,
            status: e.status,
            order: e.order,
            publishedAt: e.publishedAt?.toISOString() ?? null,
            tags: e.tags.map((t) => t.name),
            related: e.related.map((r) => `${r.section.category.slug}/${r.section.slug}/${r.slug}`).sort(),
          };
        }),
      })),
    };
    await write(path.join("categories", `${c.slug}.json`), doc);
  }

  const tags = await prisma.tag.findMany({ select: { name: true, slug: true }, orderBy: { slug: "asc" } });
  await write("tags.json", tags);

  const settings = await prisma.siteSetting.findMany({ select: { key: true, value: true }, orderBy: { key: "asc" } });
  await write("settings.json", settings);

  console.log(`Exported to ${outDir}`);
  console.log({ categories: categories.length, sections: categories.reduce((n, c) => n + c.sections.length, 0), entries: entryCount, tags: tags.length, settings: settings.length });
}

main()
  .catch((err) => {
    console.error("Export failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
