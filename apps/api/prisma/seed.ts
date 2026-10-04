import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PERMISSIONS, SYSTEM_ROLES, type PermissionKey } from "../src/config/permissions.js";

const prisma = new PrismaClient();

/** Safe to run many times: everything is an upsert, and an existing admin is left alone. */
async function main() {
  // 1. Permissions: copy the list from code into the table.
  for (const [key, description] of Object.entries(PERMISSIONS)) {
    await prisma.permission.upsert({ where: { key }, update: { description }, create: { key, description } });
  }

  // 2. Built-in roles. They start with the permissions listed in code. On later runs the seed only
  //    ADDS missing ones (connect), never removes: an admin may have extended a built-in role in the
  //    console, and system roles cannot lose permissions anyway.
  for (const [name, role] of Object.entries(SYSTEM_ROLES)) {
    const keys: readonly PermissionKey[] = role.permissions;
    await prisma.role.upsert({
      where: { name },
      update: { isSystem: true, permissions: { connect: keys.map((key) => ({ key })) } },
      create: { name, description: role.description, isSystem: true, permissions: { connect: keys.map((key) => ({ key })) } },
    });
  }

  // 3. First admin. The password comes from the environment, never from the repo.
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set: skipping the admin account.");
    return;
  }
  if (password.length < 12) throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists: left unchanged.`);
    return;
  }
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "ADMIN" } });
  await prisma.user.create({
    data: { email, name: "Admin", passwordHash: await bcrypt.hash(password, 12), roleId: adminRole.id },
  });
  console.log(`Created admin ${email}.`);
}

main()
  .then(async () => {
    const counts = { permissions: await prisma.permission.count(), roles: await prisma.role.count(), users: await prisma.user.count() };
    console.log("Seed complete:", counts);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
