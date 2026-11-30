// Settings, the audit log and the jobs page.
import { randomUUID } from "node:crypto";
import { asAdmin, auditOf, client, M, PASSWORD, prisma, resetDatabase } from "./helpers.js";

let admin: Awaited<ReturnType<typeof asAdmin>>;
beforeEach(async () => {
  await resetDatabase();
  admin = await asAdmin();
});

type Setting = { key: string; value: unknown; isDefault: boolean };
const settings = async (): Promise<Setting[]> => (await admin.get(`${M}/settings`)).body.data.settings;
const setting = async (key: string) => (await settings()).find((s) => s.key === key)!;
const save = (values: object) => admin.patch(`${M}/settings`, { values });

describe("settings", () => {
  it("shows every setting with its default", async () => {
    expect(await setting("site.name")).toMatchObject({ value: "PrepHub", isDefault: true });
  });

  it("saves values, records only what changed, and null brings the default back", async () => {
    expect((await save({ "site.name": "My Hub", "home.featuredCategories": 6 })).status).toBe(200);

    expect(await setting("site.name")).toMatchObject({ value: "My Hub", isDefault: false });
    const [log] = await auditOf("settings.updated");
    expect(log?.after).toEqual({ "site.name": '"My Hub"' });

    await save({ "site.name": null });
    expect(await setting("site.name")).toMatchObject({ value: "PrepHub", isDefault: true });
  });

  it.each([
    ["an unknown setting", { "site.colour": "red" }],
    ["a number out of range", { "home.featuredCategories": 25 }],
    ["a bad email", { "site.contactEmail": "nope" }],
    ["an incomplete banner", { "site.announcement": { enabled: true } }],
  ])("refuses %s and saves nothing", async (_what, values) => {
    const res = await save({ "site.name": "Should not be saved", ...values });

    expect(res.status).toBe(422);
    expect(await setting("site.name")).toMatchObject({ isDefault: true });
    expect(await auditOf("settings.updated")).toHaveLength(0);
  });

  it("never shows private settings to the public", async () => {
    await save({ "admin.internalNote": "staff only secret", "site.name": "Public name" });

    const res = await client().get("/api/v1/delivery/settings");

    expect(JSON.stringify(res.body)).toContain("Public name");
    expect(JSON.stringify(res.body)).not.toContain("staff only secret");
  });
});

describe("audit log", () => {
  type Log = { id: string; action: string; actor: { email: string } | null; requestId: string };
  const logs = async (query = "") => (await admin.get(`${M}/audit-logs${query}`)).body as { data: { logs: Log[] }; meta: { nextCursor: string | null } };
  const createTags = async (count: number) => {
    for (let i = 0; i < count; i++) await admin.post(`${M}/tags`, { name: `tag ${i}` });
  };

  it("records the request id that the response carried", async () => {
    const res = await admin.post(`${M}/tags`, { name: "x" });
    const [log] = await auditOf("tag.created");
    expect(log?.requestId).toBe(res.headers["x-request-id"]);
  });

  it("pages with a cursor, newest first, without repeats or gaps", async () => {
    await createTags(5);
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page = await logs(`?limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      seen.push(...page.data.logs.map((l) => l.id));
      cursor = page.meta.nextCursor;
    } while (cursor);

    const all = await prisma.auditLog.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
    expect(seen).toEqual(all.map((l) => l.id));
  });

  it("filters, shows one record and counts actions", async () => {
    await createTags(2);
    await client().post("/api/v1/auth/login", { email: admin.user.email, password: "wrong password!!" });

    expect((await logs("?action=tag.created")).data.logs).toHaveLength(2);
    expect((await logs("?actionPrefix=tag.")).data.logs).toHaveLength(2);
    expect((await logs("?outcome=FAILURE")).data.logs.map((l) => l.action)).toEqual(["auth.login_failed"]);
    expect((await logs(`?actor=${admin.user.email.slice(0, 9)}`)).data.logs.length).toBeGreaterThan(0);
    expect((await logs(`?from=${encodeURIComponent(new Date(Date.now() + 60_000).toISOString())}`)).data.logs).toEqual([]);

    const [first] = (await logs("?action=tag.created")).data.logs;
    expect((await admin.get(`${M}/audit-logs/${first!.id}`)).body.data.log).toMatchObject({ action: "tag.created", after: { name: "tag 1" } });
    const actions = (await admin.get(`${M}/audit-logs/actions`)).body.data.actions;
    expect(actions).toContainEqual({ action: "tag.created", count: 2 });
  });

  it("refuses a broken cursor and an unknown record", async () => {
    expect((await admin.get(`${M}/audit-logs?cursor=nonsense`)).status).toBe(422);
    expect((await admin.get(`${M}/audit-logs/${randomUUID()}`)).status).toBe(404);
  });

  it("cannot be changed through the API or the database", async () => {
    await createTags(1);
    const [log] = await auditOf("tag.created");

    expect((await admin.patch(`${M}/audit-logs/${log!.id}`, { action: "x" })).status).toBe(404);
    expect((await admin.delete(`${M}/audit-logs/${log!.id}`)).status).toBe(404);
    await expect(prisma.auditLog.update({ where: { id: log!.id }, data: { action: "x" } })).rejects.toThrow("append-only");
    await expect(prisma.auditLog.delete({ where: { id: log!.id } })).rejects.toThrow("append-only");
  });

  it("holds no passwords or tokens", async () => {
    const res = await client().post("/api/v1/auth/login", { email: admin.user.email, password: PASSWORD });
    const everything = JSON.stringify(await prisma.auditLog.findMany());

    expect(everything).not.toContain(PASSWORD);
    for (const cookie of res.headers["set-cookie"] as unknown as string[]) {
      expect(everything).not.toContain(cookie.split(";")[0]!.split("=")[1]);
    }
  });
});

describe("jobs", () => {
  it("reports the queue", async () => {
    const res = await admin.get(`${M}/jobs`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ driver: "in-memory", jobs: expect.any(Array), deadLetters: [] });
  });
});
