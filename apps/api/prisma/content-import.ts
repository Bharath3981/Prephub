/**
 * Fills the database with the content saved by `yarn db:export` (prisma/data/*). Run it on a new
 * database after `yarn db:deploy`. It also makes sure the essentials exist (permissions, the ADMIN and
 * EDITOR roles, and the first admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD), so `yarn db:seed`
 * is not needed first.
 *
 *   yarn db:import                 add or update everything in the files (never deletes)
 *   yarn db:import --prune         also delete categories, sections and entries that are not in the files
 *   yarn db:import --dir ./x       read from somewhere else
 *
 * Safe to run again: rows are matched by slug and updated, never duplicated. Users, sessions and the
 * audit log are never touched.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Prisma, PrismaClient } from "@prisma/client";
import { slugify } from "../src/utils/util.slugify.js";
import { seedEssentials } from "./seed-essentials.js";

const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));
const dirFlag = process.argv.indexOf("--dir");
const dir = path.resolve(dirFlag > -1 ? process.argv[dirFlag + 1]! : path.join(here, "data"));
const prune = process.argv.includes("--prune");

interface EntryFile {
  slug: string;
  kind: "CONCEPT" | "QUESTION" | "EXAMPLE";
  title: string;
  summary: string | null;
  body: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  meta: Prisma.JsonValue | null;
  status: "DRAFT" | "PUBLISHED";
  order: number;
  publishedAt: string | null;
  tags: string[];
  related: string[];
}
interface SectionFile {
  slug: string;
  name: string;
  description: string | null;
  kind: "CONCEPT" | "QUESTION" | "EXAMPLE";
  status: "DRAFT" | "PUBLISHED";
  order: number;
  entries: EntryFile[];
}
interface CategoryFile {
  slug: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED";
  visibility: "PUBLIC" | "AUTHENTICATED" | "ROLES" | "DRAFT";
  order: number;
  sections: SectionFile[];
}

const readJson = async <T>(file: string): Promise<T> => JSON.parse(await readFile(path.join(dir, file), "utf8")) as T;
const json = (v: Prisma.JsonValue | null) => (v === null ? Prisma.JsonNull : (v as Prisma.InputJsonValue));

async function main() {
  let files: string[];
  try {
    files = (await readdir(path.join(dir, "categories"))).filter((f) => f.endsWith(".json")).sort();
  } catch {
    throw new Error(`No export found in ${dir}. Run "yarn db:export" first (or check --dir).`);
  }

  // 0. The essentials every database needs (permissions, built-in roles, first admin).
  await seedEssentials(prisma);

  // 1. Tags first, so entries can attach to them.
  const tags = await readJson<{ name: string; slug: string }[]>("tags.json");
  for (const t of tags) {
    await prisma.tag.upsert({ where: { slug: t.slug }, update: { name: t.name }, create: { name: t.name, slug: t.slug } });
  }

  // 2. Site settings.
  const settings = await readJson<{ key: string; value: Prisma.JsonValue }[]>("settings.json");
  for (const s of settings) {
    await prisma.siteSetting.upsert({ where: { key: s.key }, update: { value: json(s.value) }, create: { key: s.key, value: json(s.value) } });
  }

  // 3. Categories, sections and entries.
  const entryIds = new Map<string, string>(); // "category/section/entry" -> id
  const links: { id: string; related: string[] }[] = [];
  const keepCategories: string[] = [];
  const keepSections: string[] = []; // section ids
  const keepEntries: string[] = []; // entry ids

  for (const file of files) {
    const c = await readJson<CategoryFile>(path.join("categories", file));
    keepCategories.push(c.slug);
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, status: c.status, visibility: c.visibility, order: c.order },
      create: { slug: c.slug, name: c.name, description: c.description, status: c.status, visibility: c.visibility, order: c.order },
    });

    for (const s of c.sections) {
      const sec = await prisma.section.upsert({
        where: { categoryId_slug: { categoryId: cat.id, slug: s.slug } },
        update: { name: s.name, description: s.description, kind: s.kind, status: s.status, order: s.order },
        create: { categoryId: cat.id, slug: s.slug, name: s.name, description: s.description, kind: s.kind, status: s.status, order: s.order },
      });
      keepSections.push(sec.id);

      for (const e of s.entries) {
        const data = {
          kind: e.kind,
          title: e.title,
          summary: e.summary,
          body: e.body,
          difficulty: e.difficulty,
          meta: json(e.meta),
          status: e.status,
          order: e.order,
          publishedAt: e.publishedAt ? new Date(e.publishedAt) : null,
        };
        const row = await prisma.entry.upsert({
          where: { sectionId_slug: { sectionId: sec.id, slug: e.slug } },
          update: data,
          create: { ...data, sectionId: sec.id, slug: e.slug },
        });
        // Replace the tag list with the saved one (creating a tag that is somehow missing).
        await prisma.entry.update({
          where: { id: row.id },
          data: {
            tags: {
              set: [],
              connectOrCreate: e.tags.map((name) => ({ where: { slug: slugify(name) }, create: { name, slug: slugify(name) } })),
            },
          },
        });
        keepEntries.push(row.id);
        entryIds.set(`${c.slug}/${s.slug}/${e.slug}`, row.id);
        if (e.related.length) links.push({ id: row.id, related: e.related });
      }
    }
  }

  // 4. Related links need every entry to exist first.
  for (const link of links) {
    const ids = link.related.map((ref) => entryIds.get(ref)).filter((x): x is string => Boolean(x));
    await prisma.entry.update({ where: { id: link.id }, data: { related: { set: ids.map((id) => ({ id })) } } });
  }

  // 5. Optionally remove content that is not in the files.
  let removed = { categories: 0, sections: 0, entries: 0 };
  if (prune) {
    removed.entries = (await prisma.entry.deleteMany({ where: { id: { notIn: keepEntries } } })).count;
    removed.sections = (await prisma.section.deleteMany({ where: { id: { notIn: keepSections } } })).count;
    removed.categories = (await prisma.category.deleteMany({ where: { slug: { notIn: keepCategories } } })).count;
  }

  console.log(`Imported from ${dir}`);
  console.log({
    categories: await prisma.category.count(),
    sections: await prisma.section.count(),
    entries: await prisma.entry.count(),
    tags: await prisma.tag.count(),
    settings: await prisma.siteSetting.count(),
    ...(prune && { pruned: removed }),
  });
}

main()
  .catch((err) => {
    if ((err as { code?: string }).code === "P2021") {
      console.error("The tables do not exist yet. Run  yarn db:deploy  first, then yarn db:import.");
    } else {
      console.error("Import failed:", err);
    }
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
