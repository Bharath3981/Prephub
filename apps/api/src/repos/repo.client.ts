import { PrismaClient } from "@prisma/client";

/**
 * The one shared Prisma client (a singleton). Each client keeps its own pool of database
 * connections, so creating one per request would quickly exhaust the database.
 * Only files in repos/ may import this.
 */
export const prisma = new PrismaClient();
