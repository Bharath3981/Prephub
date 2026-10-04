import { Prisma } from "@prisma/client";
import { ConflictError } from "../errors/error.app.js";

/**
 * Turns Prisma's "unique constraint failed" (P2002) into a 409. The database constraint is
 * the real guard against duplicates: a "check then insert" in code would race.
 */
export const rethrowUniqueViolation = (err: unknown, message: string): never => {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    throw new ConflictError(message);
  }
  throw err;
};
