import { prisma } from "./repo.client.js";

/** Cheapest possible query: proves the database is reachable and answering. */
export const ping = async (): Promise<void> => {
  await prisma.$queryRaw`SELECT 1`;
};
