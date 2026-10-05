import { PrismaClient } from "@prisma/client";
import { seedEssentials } from "./seed-essentials.js";

const prisma = new PrismaClient();

seedEssentials(prisma)
  .then(async () => {
    const counts = { permissions: await prisma.permission.count(), roles: await prisma.role.count(), users: await prisma.user.count() };
    console.log("Seed complete:", counts);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
