import { randomUUID } from "node:crypto";
import { asAdmin, auditOf, M, prisma, resetDatabase } from "./helpers.js";

let admin: Awaited<ReturnType<typeof asAdmin>>;
beforeEach(async () => {
  await resetDatabase();
  admin = await asAdmin();
});

const tag = async (name: string) => {
  const res = await admin.post(`${M}/tags`, { name });
  expect(res.status).toBe(201);
  return res.body.data.tag as { id: string; slug: string };
};
/** An entry that uses the given tags. */
const entryWith = async (slug: string, tags: string[]) => {
  const category = await prisma.category.upsert({ where: { slug: "javascript" }, update: {}, create: { name: "JS", slug: "javascript" } });
  const section =
    (await prisma.section.findFirst({ where: { categoryId: category.id } })) ??
    (await prisma.section.create({ data: { categoryId: category.id, name: "Q", slug: "questions", kind: "QUESTION" } }));
  expect((await admin.post(`${M}/sections/${section.id}/entries`, { title: slug, slug, body: "x", tags })).status).toBe(201);
};
const names = async (query = "") => (await admin.get(`${M}/tags${query}`)).body.data.tags.map((t: { name: string }) => t.name);

describe("tags", () => {
  it("derives the address from the name", async () => {
    expect((await tag("Event Loop")).slug).toBe("event-loop");
    expect((await auditOf("tag.created"))[0]?.after).toEqual({ name: "Event Loop", slug: "event-loop" });
  });

  it.each([["", 422], ["!!!", 422], ["x".repeat(41), 422]])("refuses the name %j", async (name, status) => {
    expect((await admin.post(`${M}/tags`, { name })).status).toBe(status);
  });

  it("treats two spellings of one name as a duplicate", async () => {
    await tag("Event Loop");
    expect((await admin.post(`${M}/tags`, { name: "event-loop" })).status).toBe(409);
  });

  it("renames, and refuses a name another tag has", async () => {
    const a = await tag("Closures");
    await tag("Scope");

    const res = await admin.patch(`${M}/tags/${a.id}`, { name: "Lexical scope" });

    expect(res.body.data.tag).toMatchObject({ name: "Lexical scope", slug: "lexical-scope" });
    expect((await admin.patch(`${M}/tags/${a.id}`, { name: "scope" })).status).toBe(409);
    expect((await admin.patch(`${M}/tags/${randomUUID()}`, { name: "x" })).status).toBe(404);
  });

  it("lists with search, usage filter and sort", async () => {
    await entryWith("one", ["used"]);
    await tag("alone");

    expect(await names()).toEqual(["alone", "used"]);
    expect(await names("?sort=usage")).toEqual(["used", "alone"]);
    expect(await names("?unused=true")).toEqual(["alone"]);
    expect(await names("?unused=false")).toEqual(["used"]);
    expect(await names("?search=lon")).toEqual(["alone"]);
  });

  it("deletes a used tag only when forced, leaving the entries", async () => {
    await entryWith("one", ["used"]);
    const [used] = await prisma.tag.findMany();

    expect((await admin.delete(`${M}/tags/${used!.id}`)).status).toBe(409);
    const res = await admin.delete(`${M}/tags/${used!.id}?force=true`);

    expect(res.body.data).toMatchObject({ detachedFromEntries: 1 });
    expect([await prisma.tag.count(), await prisma.entry.count()]).toEqual([0, 1]);
  });

  it("merges one tag into another without losing links", async () => {
    await entryWith("one", ["js"]);
    await entryWith("two", ["js", "javascript"]);
    const find = (slug: string) => prisma.tag.findUniqueOrThrow({ where: { slug }, include: { entries: true } });
    const [from, into] = [await find("js"), await find("javascript")];

    const res = await admin.post(`${M}/tags/${from.id}/merge`, { intoId: into.id });

    expect(res.status).toBe(200);
    expect((await find("javascript")).entries).toHaveLength(2);
    expect(await prisma.tag.count()).toBe(1);
    expect(await auditOf("tag.merged")).toHaveLength(1);
  });

  it("refuses to merge a tag into itself or into nothing", async () => {
    const a = await tag("a");
    expect((await admin.post(`${M}/tags/${a.id}/merge`, { intoId: a.id })).status).toBe(422);
    expect((await admin.post(`${M}/tags/${a.id}/merge`, { intoId: randomUUID() })).status).toBe(404);
    expect(await prisma.tag.count()).toBe(1);
  });

  it("removes only unused tags", async () => {
    await entryWith("one", ["used"]);
    await tag("alone");

    expect((await admin.post(`${M}/tags/prune`)).body.data).toEqual({ deleted: 1 });
    expect(await names()).toEqual(["used"]);
    expect((await admin.post(`${M}/tags/prune`)).body.data).toEqual({ deleted: 0 });
    expect(await auditOf("tag.pruned")).toHaveLength(1);
  });
});
