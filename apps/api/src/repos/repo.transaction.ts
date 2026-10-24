import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";

/**
 * A database client: either the shared client or the one handed out inside a transaction.
 * Repo functions take it as an optional last argument (default: the shared client), so the same
 * function works inside and outside a transaction.
 */
export type Db = Prisma.TransactionClient;

/**
 * Runs a function inside ONE database transaction. The function receives the transaction's
 * client as its first argument; every query made with that client commits together, or all of
 * them roll back if anything throws. The wrapped function is called without that first argument:
 *
 *   const remove = withTransaction(async (db, id: string) => { ... uses db ... });
 *   await remove("42");
 */
export const withTransaction =
  <A extends unknown[], R>(fn: (db: Db, ...args: A) => Promise<R>) =>
  (...args: A): Promise<R> =>
    prisma.$transaction((tx) => fn(tx, ...args));
