// Managing people: the most security-sensitive admin actions.
import { randomUUID } from "node:crypto";
import { emailSender } from "../src/adapters/adapter.email.js";
import { registerJobs } from "../src/jobs/job.index.js";
import { asAdmin, auditOf, client, createRole, createUser, jobsFinished, M, PASSWORD, prisma, resetDatabase, signedIn } from "./helpers.js";

type Admin = Awaited<ReturnType<typeof asAdmin>>;
let admin: Admin;
let sent: jest.SpyInstance;
const anyone = client();

beforeAll(registerJobs);
beforeEach(async () => {
  await resetDatabase();
  admin = await asAdmin();
  sent = jest.spyOn(emailSender, "send").mockResolvedValue();
});
afterEach(jobsFinished);

const roleId = async (name: string) => (await prisma.role.findUniqueOrThrow({ where: { name } })).id;
const status = async (id: string) => (await prisma.user.findUniqueOrThrow({ where: { id } })).status;
const login = (email: string, password = PASSWORD) => anyone.post("/api/v1/auth/login", { email, password });
/** Staff who can manage users and content tags, but are not administrators. */
const manager = () => signedIn({ permissions: ["admin.access", "user.manage", "tag.view"] });

describe("creating a user", () => {
  const invite = async (by: Admin, body: object = {}) =>
    by.post(`${M}/users`, { email: "New.Person@Example.test", name: "New Person", roleId: await roleId("VIEWER"), ...body });

  it("returns a one-use invite link, emails the same link and lets the person choose a password", async () => {
    const res = await invite(admin);

    expect(res.status).toBe(201);
    expect(res.headers["cache-control"]).toContain("no-store");
    expect(res.body.data.user).toMatchObject({ email: "new.person@example.test", status: "ACTIVE", role: { name: "VIEWER" } });
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
    const link: string = res.body.data.inviteLink;
    await jobsFinished();
    expect(sent.mock.calls[0]?.[0]).toMatchObject({ to: "new.person@example.test", text: expect.stringContaining(link) });

    const token = new URL(link).searchParams.get("token")!;
    const reset = () => anyone.post("/api/v1/auth/reset-password", { token, password: "my own long password" });
    expect((await reset()).status).toBe(200);
    expect((await reset()).status).toBe(400);
    expect((await login("new.person@example.test", "my own long password")).status).toBe(200);
  });

  it("records who invited whom, never the link", async () => {
    const res = await invite(admin);
    await jobsFinished();
    const token = new URL(res.body.data.inviteLink).searchParams.get("token")!;

    expect((await auditOf("user.created"))[0]).toMatchObject({ actorId: admin.userId, entityId: res.body.data.user.id });
    expect(await auditOf("user.invite_sent")).toHaveLength(1);
    expect(JSON.stringify(await prisma.auditLog.findMany())).not.toContain(token);
  });

  it("refuses an email that is already used", async () => {
    await invite(admin);
    expect((await invite(admin, { email: "new.person@example.test" })).status).toBe(409);
  });

  it("refuses an unknown role and bad input (422)", async () => {
    expect((await invite(admin, { roleId: randomUUID() })).status).toBe(422);
    expect((await invite(admin, { email: "nope" })).status).toBe(422);
    expect((await invite(admin, { password: "chosen by the admin" })).status).toBe(422);
  });

  it("cannot hand out a role with permissions the creator lacks", async () => {
    const lead = await manager();

    const res = await invite(lead as Admin, { roleId: await roleId("ADMIN") });

    expect(res.status).toBe(403);
    expect(res.body.error.message).toContain("permissions you do not hold");
    expect(await prisma.user.count({ where: { email: "new.person@example.test" } })).toBe(0);
  });
});

describe("reading users", () => {
  it("lists, searches and filters, without secrets", async () => {
    await createUser({ role: "VIEWER", name: "Asha", status: "DISABLED" });

    const res = await admin.get(`${M}/users?search=ash&status=DISABLED`);

    expect(res.body.data.users.map((u: { name: string }) => u.name)).toEqual(["Asha"]);
    expect(res.body.meta).toMatchObject({ total: 1 });
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);
    expect((await admin.get(`${M}/users/${randomUUID()}`)).status).toBe(404);
  });
});

describe("acting on yourself", () => {
  it.each([
    ["disable your account", (a: Admin) => a.post(`${M}/users/${a.userId}/disable`)],
    ["change your role", async (a: Admin) => a.patch(`${M}/users/${a.userId}`, { roleId: await roleId("VIEWER") })],
    ["send yourself a reset link", (a: Admin) => a.post(`${M}/users/${a.userId}/send-password-reset`)],
  ])("you cannot %s", async (_what, act) => {
    await createUser({ role: "ADMIN" }); // another manager exists, so only the self rule applies
    expect((await act(admin)).status).toBe(403);
    expect(await status(admin.userId)).toBe("ACTIVE");
  });

  it("you can rename yourself and log yourself out everywhere", async () => {
    expect((await admin.patch(`${M}/users/${admin.userId}`, { name: "Renamed" })).status).toBe(200);
    expect((await admin.post(`${M}/users/${admin.userId}/revoke-sessions`)).body.data.revoked).toBe(1);
    expect((await admin.get(`${M}/users`)).status).toBe(401);
  });
});

describe("acting on someone with more permissions", () => {
  it.each([
    ["rename", (a: Admin, id: string) => a.patch(`${M}/users/${id}`, { name: "x" })],
    ["disable", (a: Admin, id: string) => a.post(`${M}/users/${id}/disable`)],
    ["enable", (a: Admin, id: string) => a.post(`${M}/users/${id}/enable`)],
    ["reset the password of", (a: Admin, id: string) => a.post(`${M}/users/${id}/send-password-reset`)],
    ["log out", (a: Admin, id: string) => a.post(`${M}/users/${id}/revoke-sessions`)],
  ])("you cannot %s them", async (_what, act) => {
    const lead = await manager();

    const res = await act(lead as Admin, admin.userId);

    expect(res.status).toBe(403);
    expect(await prisma.user.findUnique({ where: { id: admin.userId } })).toMatchObject({ status: "ACTIVE", name: "Test User" });
    expect((await admin.get(`${M}/users`)).status).toBe(200);
  });
});

describe("account actions", () => {
  it("changes a role, effective on the person's next request", async () => {
    const person = await signedIn({ role: "VIEWER" });
    expect((await person.get(`${M}/tags`)).status).toBe(403);

    expect((await admin.patch(`${M}/users/${person.userId}`, { roleId: await roleId("EDITOR") })).status).toBe(200);

    expect((await person.get(`${M}/tags`)).status).toBe(200);
    expect(await auditOf("user.updated")).toHaveLength(1);
  });

  it("disabling ends every session and blocks login; enabling restores it", async () => {
    const person = await signedIn({ role: "VIEWER" });

    expect((await admin.post(`${M}/users/${person.userId}/disable`)).status).toBe(200);

    expect((await person.get("/api/v1/auth/me")).status).toBe(401);
    expect((await login(person.user.email)).status).toBe(401);
    expect((await admin.post(`${M}/users/${person.userId}/send-password-reset`)).status).toBe(409);
    expect((await auditOf("user.disabled"))[0]?.before).toMatchObject({ status: "ACTIVE", activeSessions: 1 });

    expect((await admin.post(`${M}/users/${person.userId}/enable`)).status).toBe(200);
    expect((await login(person.user.email)).status).toBe(200);
    expect(await auditOf("user.enabled")).toHaveLength(1);
  });

  it("clears a login lock when enabling", async () => {
    const person = await createUser({ role: "VIEWER", status: "DISABLED" });
    await prisma.user.update({ where: { id: person.id }, data: { lockedUntil: new Date(Date.now() + 60_000) } });
    await admin.post(`${M}/users/${person.id}/enable`);
    expect((await login(person.email)).status).toBe(200);
  });

  it("sends a password reset that keeps the old password until it is used", async () => {
    const person = await createUser({ role: "VIEWER" });

    const res = await admin.post(`${M}/users/${person.id}/send-password-reset`);

    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toContain("no-store");
    expect(res.body.data).toMatchObject({ expiresInMinutes: 30, resetLink: expect.stringContaining("/reset-password?token=") });
    expect((await login(person.email)).status).toBe(200);
    await jobsFinished();
    expect(await auditOf("user.password_reset_issued")).toHaveLength(1);
    expect(sent.mock.calls[0]?.[0].text).toContain(res.body.data.resetLink);
  });
});

describe("the last user manager", () => {
  it.each([1, 2, 3, 4, 5])("cannot be removed by two managers disabling each other at once (round %i)", async () => {
    const second = await asAdmin();

    const results = await Promise.all([
      admin.post(`${M}/users/${second.userId}/disable`),
      second.post(`${M}/users/${admin.userId}/disable`),
    ]);

    // One wins. The other is refused: as the last manager (409) or because their session just ended (401).
    expect(results.map((r) => r.status).filter((s) => s === 200)).toHaveLength(1);
    expect(await prisma.user.count({ where: { status: "ACTIVE" } })).toBe(1);
  });

  it("cannot be removed by two managers demoting each other at once", async () => {
    const second = await asAdmin();
    const viewer = await roleId("VIEWER");

    await Promise.all([
      admin.patch(`${M}/users/${second.userId}`, { roleId: viewer }),
      second.patch(`${M}/users/${admin.userId}`, { roleId: viewer }),
    ]);

    expect(await prisma.user.count({ where: { role: { name: "ADMIN" }, status: "ACTIVE" } })).toBeGreaterThanOrEqual(1);
  });

  const MANAGING = ["admin.access", "user.manage", "role.manage"];
  const NOT_MANAGING = ["admin.access", "role.manage"];
  const managers = () => prisma.user.count({ where: { status: "ACTIVE", role: { permissions: { some: { key: "user.manage" } } } } });

  it("cannot be removed by editing the only role that manages users", async () => {
    await prisma.user.deleteMany();
    const role = await createRole(MANAGING);
    const only = await signedIn({ roleId: role.id });

    const res = await only.patch(`${M}/roles/${role.id}`, { permissionKeys: NOT_MANAGING, description: "changed" });

    expect([res.status, res.body.error.message]).toEqual([409, "Cannot remove the last active user manager"]);
    expect(await managers()).toBe(1);
    expect(await prisma.role.findUniqueOrThrow({ where: { id: role.id } })).toMatchObject({ description: null }); // nothing saved
    expect(await auditOf("role.updated")).toHaveLength(0);
  });

  it("may lose the permission in one role while another manager remains", async () => {
    const role = await createRole(MANAGING);
    await createUser({ roleId: role.id });

    const res = await admin.patch(`${M}/roles/${role.id}`, { permissionKeys: NOT_MANAGING });

    expect(res.status).toBe(200);
    expect(await managers()).toBe(1); // the administrator
  });

  it("does not count a disabled account as a remaining manager", async () => {
    await prisma.user.deleteMany();
    const role = await createRole(MANAGING);
    const only = await signedIn({ roleId: role.id });
    await createUser({ role: "ADMIN", status: "DISABLED" });

    expect((await only.patch(`${M}/roles/${role.id}`, { permissionKeys: NOT_MANAGING })).status).toBe(409);
  });

  it.each([1, 2, 3, 4, 5])("cannot be removed by editing two roles at once (round %i)", async () => {
    await prisma.user.deleteMany();
    const [first, second] = [await createRole(MANAGING), await createRole(MANAGING)];
    const a = await signedIn({ roleId: first.id });
    const b = await signedIn({ roleId: second.id });

    const results = await Promise.all([
      a.patch(`${M}/roles/${second.id}`, { permissionKeys: NOT_MANAGING }),
      b.patch(`${M}/roles/${first.id}`, { permissionKeys: NOT_MANAGING }),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await managers()).toBe(1);
  });
});
