// Categories, sections and entries: what an admin can do, what is refused, and what readers then see.
import { randomUUID } from "node:crypto";
import { asAdmin, auditOf, client, M, prisma, resetDatabase } from "./helpers.js";

type Admin = Awaited<ReturnType<typeof asAdmin>>;
let admin: Admin;
const reader = client(); // a visitor who is not signed in
const D = "/api/v1/delivery";

beforeEach(async () => {
  await resetDatabase();
  admin = await asAdmin();
});

const category = async (body: object = {}) => {
  const res = await admin.post(`${M}/categories`, { name: "JavaScript", slug: "javascript", ...body });
  expect(res.status).toBe(201);
  return res.body.data.category as { id: string; slug: string };
};
const section = async (categoryId: string, body: object = {}) => {
  const res = await admin.post(`${M}/categories/${categoryId}/sections`, { name: "Questions", slug: "questions", kind: "QUESTION", ...body });
  expect(res.status).toBe(201);
  return res.body.data.section as { id: string; slug: string };
};
const entry = async (sectionId: string, body: object = {}) => {
  const res = await admin.post(`${M}/sections/${sectionId}/entries`, { title: "Closures", slug: "closures", body: "A closure remembers.", ...body });
  expect(res.status).toBe(201);
  return res.body.data.entry as { id: string; slug: string; status: string; publishedAt: string | null };
};
/** A published category with a published section, ready to hold entries. */
const publishedPlace = async (visibility = "PUBLIC") => {
  const c = await category({ status: "PUBLISHED", visibility });
  const s = await section(c.id, { status: "PUBLISHED" });
  return { c, s };
};
const paths = (res: { body: { error: { details: { path: string }[] } } }) => res.body.error.details.map((d) => d.path);

describe("categories", () => {
  it("creates a draft that nobody outside can see, and records who did it", async () => {
    const res = await admin.post(`${M}/categories`, { name: " JavaScript ", slug: "JavaScript" });

    expect(res.status).toBe(201);
    expect(res.body.data.category).toMatchObject({ name: "JavaScript", slug: "javascript", status: "DRAFT", visibility: "DRAFT", sectionCount: 0 });
    const [log] = await auditOf("category.created");
    expect(log).toMatchObject({ actorId: admin.userId, entityId: res.body.data.category.id, outcome: "SUCCESS" });
    expect(log?.after).toMatchObject({ slug: "javascript" });
  });

  it.each([
    ["no name", { slug: "valid" }, "body.name"],
    ["a bad slug", { name: "X", slug: "Not Valid" }, "body.slug"],
    ["a reserved slug", { name: "X", slug: "admin" }, "body.slug"],
    ["publishing something nobody can see", { name: "X", slug: "xx", status: "PUBLISHED" }, "body.visibility"],
  ])("refuses %s (422)", async (_name, body, path) => {
    const res = await admin.post(`${M}/categories`, body);

    expect(res.status).toBe(422);
    expect(paths(res)).toContain(path);
    expect(await prisma.category.count()).toBe(0);
  });

  it("refuses fields it does not know", async () => {
    const res = await admin.post(`${M}/categories`, { name: "X", slug: "xx", order: 99 });
    expect(res.status).toBe(422);
  });

  it("refuses a duplicate address (409) and writes no audit record for the failed change", async () => {
    await category();
    const res = await admin.post(`${M}/categories`, { name: "Other", slug: "javascript" });

    expect(res.status).toBe(409);
    expect(await auditOf("category.created")).toHaveLength(1);
  });

  it("reads, lists and updates", async () => {
    const c = await category();

    const patched = await admin.patch(`${M}/categories/${c.id}`, { name: "JS", description: "Language" });

    expect(patched.status).toBe(200);
    expect((await admin.get(`${M}/categories/${c.id}`)).body.data.category).toMatchObject({ name: "JS", description: "Language", slug: "javascript" });
    expect((await admin.get(`${M}/categories`)).body.data.categories).toHaveLength(1);
    expect((await auditOf("category.updated"))[0]?.after).toMatchObject({ name: "JS" });
  });

  it("checks the rules against the result of an update", async () => {
    const c = await category(); // visibility DRAFT
    expect((await admin.patch(`${M}/categories/${c.id}`, { status: "PUBLISHED" })).status).toBe(422);
    expect((await admin.patch(`${M}/categories/${c.id}`, { slug: "api" })).status).toBe(422);
    expect((await admin.patch(`${M}/categories/${c.id}`, {})).status).toBe(422);
  });

  it("answers 404 for an unknown category", async () => {
    const id = randomUUID();
    expect((await admin.get(`${M}/categories/${id}`)).status).toBe(404);
    expect((await admin.patch(`${M}/categories/${id}`, { name: "x" })).status).toBe(404);
    expect((await admin.delete(`${M}/categories/${id}`)).status).toBe(404);
  });

  it("saves a new order only for the complete list", async () => {
    const a = await category({ slug: "aa" });
    const b = await category({ slug: "bb" });
    const reorder = (ids: string[]) => admin.post(`${M}/categories/reorder`, { ids });

    expect((await reorder([b.id])).status).toBe(422);
    expect((await reorder([b.id, randomUUID()])).status).toBe(422);
    expect((await reorder([b.id, b.id])).status).toBe(422);
    expect((await reorder([b.id, a.id])).status).toBeLessThan(300);

    const slugs = (await admin.get(`${M}/categories`)).body.data.categories.map((c: { slug: string }) => c.slug);
    expect(slugs).toEqual(["bb", "aa"]);
    expect(await auditOf("category.reordered")).toHaveLength(1);
  });

  it("deletes a category with content only when asked to cascade", async () => {
    const c = await category();
    const s = await section(c.id);
    await entry(s.id);

    expect((await admin.delete(`${M}/categories/${c.id}`)).status).toBe(409);
    expect(await prisma.entry.count()).toBe(1);

    expect((await admin.delete(`${M}/categories/${c.id}?cascade=true`)).status).toBe(200);
    expect([await prisma.category.count(), await prisma.section.count(), await prisma.entry.count()]).toEqual([0, 0, 0]);
    expect((await auditOf("category.deleted"))[0]?.before).toMatchObject({ slug: "javascript", deletedSections: 1 });
  });
});

describe("sections", () => {
  it("belong to an existing category and have unique addresses inside it", async () => {
    const a = await category({ slug: "aa" });
    const b = await category({ slug: "bb" });
    await section(a.id);
    await section(b.id); // the same address in another category is fine

    expect((await admin.post(`${M}/categories/${a.id}/sections`, { name: "Q", slug: "questions", kind: "QUESTION" })).status).toBe(409);
    expect((await admin.post(`${M}/categories/${randomUUID()}/sections`, { name: "Q", slug: "qq", kind: "QUESTION" })).status).toBe(404);
    expect((await admin.post(`${M}/categories/${a.id}/sections`, { name: "Q", slug: "qq", kind: "VIDEO" })).status).toBe(422);
  });

  it("can change kind only while empty", async () => {
    const c = await category();
    const s = await section(c.id);
    expect((await admin.patch(`${M}/sections/${s.id}`, { kind: "CONCEPT" })).status).toBe(200);
    await entry(s.id);

    expect((await admin.patch(`${M}/sections/${s.id}`, { kind: "EXAMPLE" })).status).toBe(409);
    expect((await admin.patch(`${M}/sections/${s.id}`, { kind: "CONCEPT", name: "Same kind" })).status).toBe(200);
  });

  it("saves a new order only for exactly this category's sections", async () => {
    const c = await category();
    const other = await category({ slug: "other" });
    const a = await section(c.id, { slug: "aa" });
    const b = await section(c.id, { slug: "bb" });
    const foreign = await section(other.id);
    const reorder = (ids: string[]) => admin.post(`${M}/categories/${c.id}/sections/reorder`, { ids });

    expect((await reorder([a.id, foreign.id])).status).toBe(422);
    expect((await reorder([a.id])).status).toBe(422);
    expect((await reorder([b.id, a.id])).status).toBeLessThan(300);
    const listed = (await admin.get(`${M}/categories/${c.id}/sections`)).body.data.sections;
    expect(listed.map((s: { id: string }) => s.id)).toEqual([b.id, a.id]);
  });

  it("deletes entries only when asked to cascade", async () => {
    const c = await category();
    const s = await section(c.id);
    await entry(s.id);

    expect((await admin.delete(`${M}/sections/${s.id}`)).status).toBe(409);
    expect((await admin.delete(`${M}/sections/${s.id}?cascade=true`)).status).toBe(200);
    expect(await prisma.entry.count()).toBe(0);
    expect(await auditOf("section.deleted")).toHaveLength(1);
  });
});

describe("entries", () => {
  let sectionId: string;
  beforeEach(async () => {
    sectionId = (await section((await category()).id)).id;
  });

  it("takes its kind from the section and starts as a draft", async () => {
    const res = await admin.post(`${M}/sections/${sectionId}/entries`, {
      title: "Closures", slug: "closures", body: "Text", difficulty: "HARD", tags: ["Event Loop", "event-loop", "Scope"],
      meta: { followUps: ["Why?"] },
    });

    expect(res.status).toBe(201);
    expect(res.body.data.entry).toMatchObject({ kind: "QUESTION", status: "DRAFT", difficulty: "HARD", meta: { followUps: ["Why?"] } });
    expect(res.body.data.entry.tags.map((t: { slug: string }) => t.slug).sort()).toEqual(["event-loop", "scope"]);
    const chosenKind = await admin.post(`${M}/sections/${sectionId}/entries`, { title: "X", slug: "xx", body: "x", kind: "CONCEPT" });
    expect(chosenKind.status).toBe(422);
  });

  it.each([
    ["no body", { title: "X", slug: "xx" }],
    ["a field of another kind", { title: "X", slug: "xx", body: "x", meta: { readingMinutes: 3 } }],
    ["too many tags", { title: "X", slug: "xx", body: "x", tags: Array.from({ length: 11 }, (_, i) => `t${i}`) }],
    ["a tag without letters", { title: "X", slug: "xx", body: "x", tags: ["!!!"] }],
    ["an unknown related entry", { title: "X", slug: "xx", body: "x", relatedIds: [randomUUID()] }],
  ])("refuses %s (422)", async (_name, body) => {
    expect((await admin.post(`${M}/sections/${sectionId}/entries`, body)).status).toBe(422);
    expect(await prisma.entry.count()).toBe(0);
  });

  it("allows a difficulty only on interview questions", async () => {
    const concepts = await section((await category({ slug: "other" })).id, { kind: "CONCEPT" });
    const res = await admin.post(`${M}/sections/${concepts.id}/entries`, { title: "X", slug: "xx", body: "x", difficulty: "EASY" });
    expect(res.status).toBe(422);
    expect(paths(res)).toContain("body.difficulty");
  });

  it("keeps addresses unique inside the section", async () => {
    await entry(sectionId);
    expect((await admin.post(`${M}/sections/${sectionId}/entries`, { title: "Again", slug: "closures", body: "x" })).status).toBe(409);
  });

  it("updates, replaces tags, and logs the length of the body instead of the body", async () => {
    const e = await entry(sectionId, { tags: ["old"] });

    const res = await admin.patch(`${M}/entries/${e.id}`, { body: "A much longer private draft", tags: ["new"] });

    expect(res.status).toBe(200);
    expect(res.body.data.entry.tags.map((t: { slug: string }) => t.slug)).toEqual(["new"]);
    const [log] = await auditOf("entry.updated");
    expect(log?.after).toMatchObject({ bodyLength: 27 });
    expect(JSON.stringify(log?.after)).not.toContain("private draft");
  });

  it("clears the details of an ordinary entry when asked", async () => {
    const e = await entry(sectionId, { meta: { followUps: ["Why?"] } });
    const res = await admin.patch(`${M}/entries/${e.id}`, { meta: null });
    expect(res.body.data.entry.meta).toBeNull();
  });

  it("cannot be related to itself", async () => {
    const e = await entry(sectionId);
    expect((await admin.patch(`${M}/entries/${e.id}`, { relatedIds: [e.id] })).status).toBe(422);
  });

  it("publishes and unpublishes, repeating safely and keeping the first publish date", async () => {
    const e = await entry(sectionId);
    const publish = () => admin.post(`${M}/entries/${e.id}/publish`);

    const first = (await publish()).body.data.entry;
    expect(first).toMatchObject({ status: "PUBLISHED", publishedAt: expect.any(String) });
    expect((await publish()).status).toBe(200);
    expect((await admin.post(`${M}/entries/${e.id}/unpublish`)).body.data.entry.status).toBe("DRAFT");
    expect((await publish()).body.data.entry.publishedAt).toBe(first.publishedAt);

    expect(await auditOf("entry.published")).toHaveLength(2);
    expect(await auditOf("entry.unpublished")).toHaveLength(1);
  });

  it("lists with filters, reorders and deletes", async () => {
    const a = await entry(sectionId, { slug: "aa", title: "Alpha" });
    const b = await entry(sectionId, { slug: "bb", title: "Beta" });
    await admin.post(`${M}/entries/${a.id}/publish`);
    const ids = async (query = "") =>
      (await admin.get(`${M}/sections/${sectionId}/entries${query}`)).body.data.entries.map((e: { id: string }) => e.id);

    expect(await ids("?status=DRAFT")).toEqual([b.id]);
    expect(await ids("?search=alph")).toEqual([a.id]);
    expect((await admin.post(`${M}/sections/${sectionId}/entries/reorder`, { ids: [b.id] })).status).toBe(422);
    expect((await admin.post(`${M}/sections/${sectionId}/entries/reorder`, { ids: [b.id, a.id] })).status).toBeLessThan(300);
    expect(await ids()).toEqual([b.id, a.id]);

    expect((await admin.delete(`${M}/entries/${a.id}`)).status).toBe(200);
    expect((await admin.get(`${M}/entries/${a.id}`)).status).toBe(404);
    expect((await auditOf("entry.deleted"))[0]?.before).toMatchObject({ title: "Alpha" });
  });

  it("sanitizes the Markdown preview", async () => {
    const res = await admin.post(`${M}/markdown/preview`, { markdown: "# Title\n<script>alert(1)</script>\n[x](javascript:alert(1))" });

    expect(res.status).toBe(200);
    expect(res.body.data.html).toContain("Title");
    expect(res.body.data.html).not.toMatch(/<script|javascript:/i);
  });

  describe("study checklists (written by the seed, not editable in the admin screen)", () => {
    const checklist = [{ id: "step-1", label: "Read about closures" }];
    const withChecklist = async () => {
      const e = await entry(sectionId);
      await prisma.entry.update({ where: { id: e.id }, data: { meta: { checklist } } });
      return e;
    };

    it("survives an update that does not mention meta", async () => {
      const e = await withChecklist();
      await admin.patch(`${M}/entries/${e.id}`, { title: "New title" });
      expect((await prisma.entry.findUniqueOrThrow({ where: { id: e.id } })).meta).toEqual({ checklist });
    });

    it("survives a save from the admin editor", async () => {
      const e = await withChecklist();
      await admin.patch(`${M}/entries/${e.id}`, { title: "Fixed a typo", meta: null }); // what the editor sends
      expect((await prisma.entry.findUniqueOrThrow({ where: { id: e.id } })).meta).toEqual({ checklist });
    });

    it("stays while the editable fields are changed and cleared", async () => {
      const e = await withChecklist();
      const stored = async () => (await prisma.entry.findUniqueOrThrow({ where: { id: e.id } })).meta;

      await admin.patch(`${M}/entries/${e.id}`, { meta: { followUps: ["Why?"], group: "Basics" } });
      expect(await stored()).toEqual({ checklist, followUps: ["Why?"], group: "Basics" });

      await admin.patch(`${M}/entries/${e.id}`, { meta: { group: "Advanced" } }); // follow-ups were removed
      expect(await stored()).toEqual({ checklist, group: "Advanced" });

      const res = await admin.patch(`${M}/entries/${e.id}`, { meta: null });
      expect(res.body.data.entry.meta).toEqual({ checklist });
    });

    it("cannot be written or replaced through the API", async () => {
      const e = await withChecklist();
      const res = await admin.patch(`${M}/entries/${e.id}`, { meta: { checklist: [] } });
      expect(res.status).toBe(422);
      expect((await prisma.entry.findUniqueOrThrow({ where: { id: e.id } })).meta).toEqual({ checklist });
    });
  });
});

describe("what readers see", () => {
  const entryUrl = `${D}/categories/javascript/sections/questions/entries/closures`;

  it("shows an entry only while it, its section and its category are published", async () => {
    const { c, s } = await publishedPlace();
    const e = await entry(s.id);
    expect((await reader.get(entryUrl)).status).toBe(404); // draft entry

    await admin.post(`${M}/entries/${e.id}/publish`);
    expect((await reader.get(entryUrl)).status).toBe(200);

    await admin.patch(`${M}/sections/${s.id}`, { status: "DRAFT" });
    expect((await reader.get(entryUrl)).status).toBe(404);
    await admin.patch(`${M}/sections/${s.id}`, { status: "PUBLISHED" });

    await admin.patch(`${M}/categories/${c.id}`, { status: "DRAFT" });
    expect((await reader.get(entryUrl)).status).toBe(404);
    await admin.patch(`${M}/categories/${c.id}`, { status: "PUBLISHED" });

    await admin.post(`${M}/entries/${e.id}/unpublish`);
    expect((await reader.get(entryUrl)).status).toBe(404);
  });

  it("keeps drafts out of lists and search", async () => {
    const { s } = await publishedPlace();
    await entry(s.id, { title: "Unfinished zebra notes", slug: "zebra", body: "zebra", tags: ["zebra"] });

    for (const url of [`${D}/categories/javascript/sections/questions/entries`, `${D}/search?q=zebra`, `${D}/questions`, `${D}/tags`]) {
      const res = await reader.get(url);
      expect(res.status).toBe(200);
      expect(JSON.stringify(res.body.data)).not.toContain("zebra");
    }
  });

  it.each([
    ["PUBLIC", 200, 200],
    ["AUTHENTICATED", 404, 200],
    ["ROLES", 404, 404],
  ])("applies %s visibility: guest %i, signed in %i", async (visibility, guest, member) => {
    await publishedPlace(visibility);
    expect((await reader.get(`${D}/categories/javascript`)).status).toBe(guest);
    expect((await admin.get(`${D}/categories/javascript`)).status).toBe(member);
  });

  it("cannot change anything", async () => {
    expect((await reader.post(`${D}/categories`, { name: "x", slug: "xx" })).status).toBe(404);
  });
});
