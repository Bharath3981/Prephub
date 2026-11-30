// Every management endpoint: who is refused, and who gets through.
import { randomUUID } from "node:crypto";
import { ALL_PERMISSIONS, expandPermissions, type PermissionKey } from "../src/config/permissions.js";
import "../src/openapi/openapi.index.js"; // registers the documented endpoints
import { registry } from "../src/openapi/openapi.registry.js";
import { routes } from "../src/routes/route.index.js";
import { auditOf, client, M, resetDatabase, signedIn } from "./helpers.js";

type Method = "get" | "post" | "patch" | "delete";
/** [method, path below /api/v1/management, permissions of which ONE is needed] */
const MATRIX: [Method, string, PermissionKey[]][] = [
  ["get", "categories", ["category.view"]],
  ["post", "categories", ["category.create"]],
  ["post", "categories/reorder", ["category.edit"]],
  ["get", "categories/:id", ["category.view"]],
  ["patch", "categories/:id", ["category.edit"]],
  ["delete", "categories/:id", ["category.delete"]],
  ["get", "categories/:categoryId/sections", ["section.view"]],
  ["post", "categories/:categoryId/sections", ["section.create"]],
  ["post", "categories/:categoryId/sections/reorder", ["section.edit"]],
  ["get", "sections/:id", ["section.view"]],
  ["patch", "sections/:id", ["section.edit"]],
  ["delete", "sections/:id", ["section.delete"]],
  ["get", "sections/:sectionId/entries", ["entry.view"]],
  ["post", "sections/:sectionId/entries", ["entry.create"]],
  ["post", "sections/:sectionId/entries/reorder", ["entry.edit"]],
  ["get", "entries/:id", ["entry.view"]],
  ["patch", "entries/:id", ["entry.edit"]],
  ["delete", "entries/:id", ["entry.delete"]],
  ["post", "entries/:id/publish", ["entry.publish"]],
  ["post", "entries/:id/unpublish", ["entry.publish"]],
  ["post", "markdown/preview", ["admin.access"]],
  ["get", "tags", ["tag.view"]],
  ["post", "tags", ["tag.manage"]],
  ["post", "tags/prune", ["tag.manage"]],
  ["get", "tags/:id", ["tag.view"]],
  ["patch", "tags/:id", ["tag.manage"]],
  ["delete", "tags/:id", ["tag.manage"]],
  ["post", "tags/:id/merge", ["tag.manage"]],
  ["get", "users", ["user.manage", "user.view"]],
  ["post", "users", ["user.manage"]],
  ["get", "users/:id", ["user.manage", "user.view"]],
  ["patch", "users/:id", ["user.manage"]],
  ["post", "users/:id/disable", ["user.manage"]],
  ["post", "users/:id/enable", ["user.manage"]],
  ["post", "users/:id/revoke-sessions", ["user.manage"]],
  ["post", "users/:id/send-password-reset", ["user.manage"]],
  ["get", "permissions", ["user.manage", "role.view"]],
  ["get", "roles", ["user.manage", "role.view"]],
  ["get", "roles/:id", ["user.manage", "role.view"]],
  ["post", "roles", ["role.manage"]],
  ["patch", "roles/:id", ["role.manage"]],
  ["delete", "roles/:id", ["role.manage"]],
  ["get", "settings", ["settings.view"]],
  ["patch", "settings", ["settings.manage"]],
  ["get", "audit-logs", ["audit.view"]],
  ["get", "audit-logs/actions", ["audit.view"]],
  ["get", "audit-logs/:id", ["audit.view"]],
  ["get", "jobs", ["jobs.view"]],
];

interface Layer {
  route?: { path: string; methods: Record<string, boolean> };
  handle: { stack?: Layer[] };
}
/** Every route Express knows, as "GET /path". */
const walk = (stack: Layer[]): string[] =>
  stack.flatMap((layer) => {
    const { route } = layer;
    if (route) return Object.keys(route.methods).map((m) => `${m.toUpperCase()} ${route.path}`);
    return layer.handle.stack ? walk(layer.handle.stack) : [];
  });

const managementRoutes = walk((routes as unknown as { stack: Layer[] }).stack).filter((r) => r.includes(` ${M}/`)).sort();
const url = (path: string) => `${M}/${path.replace(/:\w+/g, randomUUID())}`;

describe("the permission table", () => {
  it("lists every management endpoint of the app", () => {
    // Adding a route without adding it to MATRIX fails here.
    expect(MATRIX.map(([method, path]) => `${method.toUpperCase()} ${M}/${path}`).sort()).toEqual(managementRoutes);
  });

  it("matches the documented endpoints", () => {
    const documented = registry.definitions
      .flatMap((d) => (d.type === "route" ? [`${d.route.method.toUpperCase()} ${d.route.path.replace(/\{(\w+)\}/g, ":$1")}`] : []))
      .filter((r) => r.includes(` ${M}/`))
      .sort();
    expect(documented).toEqual(managementRoutes);
  });
});

describe.each(MATRIX)("%s %s", (method, path, anyOf) => {
  beforeAll(resetDatabase);

  it("refuses a visitor who is not signed in (401)", async () => {
    const res = await client()[method](url(path));
    expect(res.status).toBe(401);
  });

  it("refuses a user who holds every other permission (403)", async () => {
    // Everything that does not include a needed permission, directly or through "x.manage" and "x.edit".
    const others = ALL_PERMISSIONS.filter((p) => !expandPermissions([p]).some((x) => anyOf.includes(x as PermissionKey)));
    const user = await signedIn({ permissions: others });

    const res = await user[method](url(path));

    expect(res.status).toBe(403);
    const [entry] = (await auditOf("auth.forbidden")).filter((a) => a.actorId === user.userId);
    expect(entry).toMatchObject({ outcome: "FAILURE" });
  });

  it.each(anyOf)("lets a user with only %s through", async (permission) => {
    const user = await signedIn({ permissions: [permission] });
    const res = await user[method](url(path));
    // The id is made up and the body empty, so 404 or 422 is expected; refusal or a crash is not.
    expect([200, 201, 404, 422]).toContain(res.status);
  });
});
