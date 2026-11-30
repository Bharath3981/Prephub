import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import request from "supertest";
import { seedEssentials } from "../prisma/seed-essentials.js";
import { createApp } from "../src/app.js";
import { queue } from "../src/adapters/adapter.queue.js";
import { prisma } from "../src/repos/repo.client.js";
import * as userRepo from "../src/repos/repo.user.js";
import * as authService from "../src/services/service.auth.js";

export { prisma };
export const app = createApp();
export const M = "/api/v1/management";
export const PASSWORD = "test-only-password-123";

afterAll(() => prisma.$disconnect());

/** Empties every table, then puts back what a new installation has: the permissions and built-in roles. */
export async function resetDatabase(): Promise<void> {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' AND tablename NOT LIKE 'Example%'`;
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
  const log = jest.spyOn(console, "log").mockImplementation(() => {}); // the seed reports that it skips the admin
  await seedEssentials(prisma);
  log.mockRestore();
}

/** A role holding exactly these permissions. */
export const createRole = (permissions: readonly string[], name = `TEST_${randomUUID().slice(0, 8).toUpperCase()}`) =>
  prisma.role.create({ data: { name, permissions: { connect: permissions.map((key) => ({ key })) } } });

export interface NewUser {
  /** A role of its own with exactly these permissions... */
  permissions?: readonly string[];
  /** ...or a built-in role by name... */
  role?: "ADMIN" | "EDITOR" | "VIEWER" | "MEMBER";
  /** ...or an existing role. */
  roleId?: string;
  email?: string;
  name?: string;
  status?: "ACTIVE" | "DISABLED";
}

export async function createUser(options: NewUser = {}) {
  const roleId =
    options.roleId ??
    (options.role
      ? (await prisma.role.findUniqueOrThrow({ where: { name: options.role } })).id
      : (await createRole(options.permissions ?? [])).id);
  return prisma.user.create({
    data: {
      email: options.email ?? `user-${randomUUID().slice(0, 8)}@example.test`,
      name: options.name ?? "Test User",
      passwordHash: bcrypt.hashSync(PASSWORD, 4), // a low cost keeps tests fast
      status: options.status ?? "ACTIVE",
      roleId,
    },
  });
}

/** Requests to the app, optionally carrying cookies. */
export function client(cookie?: string) {
  const send = (method: "get" | "post" | "patch" | "delete", url: string) => {
    const call = request(app)[method](url);
    return cookie ? call.set("Cookie", cookie) : call;
  };
  return {
    get: (url: string) => send("get", url),
    post: (url: string, body: object = {}) => send("post", url).send(body),
    patch: (url: string, body: object = {}) => send("patch", url).send(body),
    delete: (url: string) => send("delete", url),
  };
}

/** A new user with a live session. Faster than logging in over HTTP, and the same session code. */
export async function signedIn(options: NewUser = {}) {
  const user = await createUser(options);
  const session = await authService.startSession((await userRepo.findByEmailWithRole(user.email))!, {}, "password");
  return { ...session, user, userId: user.id, ...client(`access_token=${session.accessToken}`) };
}

export const asAdmin = () => signedIn({ role: "ADMIN" });

export const auditOf = (action: string) => prisma.auditLog.findMany({ where: { action }, orderBy: { createdAt: "asc" } });

/** Waits until every background job has finished. */
export async function jobsFinished(): Promise<void> {
  for (let i = 0; i < 200; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    if (queue.stats().jobs.every((j) => j.running === 0 && j.enqueued === j.succeeded + j.deadLettered)) return;
  }
  throw new Error("Background jobs did not finish");
}
