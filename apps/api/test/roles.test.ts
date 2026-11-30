import { randomUUID } from "node:crypto";
import { SYSTEM_ROLES } from "../src/config/permissions.js";
import { asAdmin, auditOf, createRole, createUser, M, prisma, resetDatabase, signedIn } from "./helpers.js";

let admin: Awaited<ReturnType<typeof asAdmin>>;
beforeEach(async () => {
  await resetDatabase();
  admin = await asAdmin();
});

const system = (name: string) => prisma.role.findUniqueOrThrow({ where: { name }, include: { permissions: true } });
const create = (body: object = {}, by = admin) =>
  by.post(`${M}/roles`, { name: "REVIEWER", permissionKeys: ["admin.access", "entry.view"], ...body });
const keysOf = async (id: string) =>
  (await prisma.role.findUniqueOrThrow({ where: { id }, include: { permissions: true } })).permissions.map((p) => p.key).sort();
/** May manage roles, and holds only a few permissions to give away. */
const roleManager = () => signedIn({ permissions: ["admin.access", "role.manage", "tag.view"] });

describe("roles", () => {
  it("lists the built-in roles and the permissions", async () => {
    const roles = (await admin.get(`${M}/roles`)).body.data.roles.map((r: { name: string }) => r.name);
    expect(roles).toEqual(expect.arrayContaining(["ADMIN", "EDITOR", "VIEWER", "MEMBER"]));
    const permissions = (await admin.get(`${M}/permissions`)).body.data.permissions;
    expect(permissions.map((p: { key: string }) => p.key)).toContain("entry.publish");
  });

  it("creates a role and records it", async () => {
    const res = await create({ description: "Reads drafts" });

    expect(res.status).toBe(201);
    expect(res.body.data.role).toMatchObject({ name: "REVIEWER", isSystem: false, userCount: 0 });
    expect((await auditOf("role.created"))[0]?.after).toMatchObject({ name: "REVIEWER" });
  });

  it.each([
    ["a bad name", { name: "no spaces allowed" }],
    ["no permissions", { permissionKeys: [] }],
    ["an invented permission", { permissionKeys: ["entry.destroy"] }],
  ])("refuses %s (422)", async (_what, body) => {
    expect((await create(body)).status).toBe(422);
  });

  it("refuses a name that exists", async () => {
    expect((await create({ name: "EDITOR" })).status).toBe(409);
  });

  it("cannot create or add a permission the person does not hold", async () => {
    const lead = await roleManager();
    expect((await create({ permissionKeys: ["user.manage"] }, lead)).status).toBe(403);

    const role = await createRole(["tag.view"]);
    expect((await lead.patch(`${M}/roles/${role.id}`, { permissionKeys: ["tag.view", "user.manage"] })).status).toBe(403);
    expect(await keysOf(role.id)).toEqual(["tag.view"]);
  });

  it("may remove a permission without holding it", async () => {
    const lead = await roleManager();
    const role = await createRole(["tag.view", "entry.edit"]);
    expect((await lead.patch(`${M}/roles/${role.id}`, { permissionKeys: ["tag.view"] })).status).toBe(200);
    expect(await keysOf(role.id)).toEqual(["tag.view"]);
  });

  it("applies a change to everyone with the role on their next request", async () => {
    const role = await createRole(["admin.access"]);
    const person = await signedIn({ roleId: role.id });
    expect((await person.get(`${M}/tags`)).status).toBe(403);

    await admin.patch(`${M}/roles/${role.id}`, { permissionKeys: ["admin.access", "tag.view"] });

    expect((await person.get(`${M}/tags`)).status).toBe(200);
  });

  it("records an update only when something changed", async () => {
    const role = await createRole(["tag.view"]);
    await admin.patch(`${M}/roles/${role.id}`, { permissionKeys: ["tag.view"] });
    expect(await auditOf("role.updated")).toHaveLength(0);

    await admin.patch(`${M}/roles/${role.id}`, { description: "New" });
    expect(await auditOf("role.updated")).toHaveLength(1);
  });

  it.each(["ADMIN", "EDITOR", "VIEWER", "MEMBER"])("never takes a permission from the built-in role %s", async (name) => {
    const role = await system(name);
    const res = await admin.patch(`${M}/roles/${role.id}`, { permissionKeys: role.permissions.slice(1).map((p) => p.key) });

    expect(res.status).toBe(409);
    expect(await keysOf(role.id)).toHaveLength(role.permissions.length);
  });

  it("can give a built-in role more", async () => {
    const viewer = await system("VIEWER");
    const keys = [...viewer.permissions.map((p) => p.key), "tag.view"];
    expect((await admin.patch(`${M}/roles/${viewer.id}`, { permissionKeys: keys })).status).toBe(200);
    expect(await keysOf(viewer.id)).toContain("tag.view");
  });

  it("never gives the sign-up role more, because anyone can get it", async () => {
    const member = await system("MEMBER");
    const keys = [...member.permissions.map((p) => p.key), "user.view"];

    const res = await admin.patch(`${M}/roles/${member.id}`, { permissionKeys: keys });

    expect(res.status).toBe(409);
    expect(await keysOf(member.id)).toEqual([...SYSTEM_ROLES.MEMBER.permissions].sort());
  });

  it("gives the sign-up role read access to content only", () => {
    expect(SYSTEM_ROLES.MEMBER.permissions.filter((p) => p !== "admin.access" && !p.endsWith(".view"))).toEqual([]);
    expect(SYSTEM_ROLES.MEMBER.permissions.filter((p) => /^(user|role|audit|settings|jobs)\./.test(p))).toEqual([]);
  });

  it("deletes only a custom role that nobody has", async () => {
    const used = await createRole(["tag.view"]);
    await createUser({ roleId: used.id });
    const unused = await createRole(["tag.view"]);

    expect((await admin.delete(`${M}/roles/${(await system("VIEWER")).id}`)).status).toBe(409);
    expect((await admin.delete(`${M}/roles/${used.id}`)).status).toBe(409);
    expect((await admin.delete(`${M}/roles/${randomUUID()}`)).status).toBe(404);
    expect((await admin.delete(`${M}/roles/${unused.id}`)).status).toBe(200);
    expect(await auditOf("role.deleted")).toHaveLength(1);
  });
});
