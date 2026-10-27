import type { ExampleOrder, ExampleProduct } from "@prisma/client";
import type { ExampleStrategy } from "../dtos/dto.example-order.js";
import { prisma } from "./repo.client.js";

/**
 * REAL-TIME EXAMPLE: placing an order for the last item, five buyers at once.
 *
 * The race: every buyer READS the stock (1), every buyer sees "there is one", every buyer WRITES an order. Between the read and
 * the write other requests run, so one item is sold several times. The strategies below differ in how they close that gap.
 *
 * There is no artificial waiting anywhere: the gap is the real time of the database round trips between the read and the write.
 */

/** One fixed product: the demo is about a single last item. */
export const EXAMPLE_PRODUCT_ID = "last-concert-ticket";

export type OrderResult =
  | { kind: "ok"; order: ExampleOrder }
  | { kind: "sold-out" }
  /** Optimistic only: every attempt lost to another buyer (the stock may still be > 0). */
  | { kind: "busy" };

// Waiting buyers can hold the transaction open for a while: allow it, instead of Prisma's 5 s default.
const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 20_000 } as const;

const createOrder = (db: Pick<typeof prisma, "exampleOrder">, buyer: string, strategy: ExampleStrategy) =>
  db.exampleOrder.create({ data: { productId: EXAMPLE_PRODUCT_ID, buyer, strategy } });

// ---------------------------------------------------------------------------------------------
// 1. NAIVE: the bug. Read, check in JavaScript, write. No transaction, no lock.
// ---------------------------------------------------------------------------------------------
const placeNaive = async (buyer: string): Promise<OrderResult> => {
  const product = await prisma.exampleProduct.findUniqueOrThrow({ where: { id: EXAMPLE_PRODUCT_ID } }); // 1. read: stock = 1
  if (product.stock < 1) return { kind: "sold-out" }; //                                                  2. check: fine (other buyers pass the check too)
  // 3. write. It writes a value computed from the OLD read ("stock - 1"), not "decrease whatever is there now" (a lost update).
  await prisma.exampleProduct.update({ where: { id: EXAMPLE_PRODUCT_ID }, data: { stock: product.stock - 1 } });
  return { kind: "ok", order: await createOrder(prisma, buyer, "naive") };
};

// ---------------------------------------------------------------------------------------------
// 2. ATOMIC: check and change in ONE statement.
//    UPDATE "ExampleProduct" SET stock = stock - 1 WHERE id = ? AND stock >= 1
//    The database runs it as one indivisible step: for the first buyer it changes 1 row; for the others the condition is
//    already false, so it changes 0 rows. No gap, so nothing to lock. The order is created in the same transaction.
// ---------------------------------------------------------------------------------------------
const placeAtomic = (buyer: string): Promise<OrderResult> =>
  prisma.$transaction(async (tx) => {
    const changed = await tx.exampleProduct.updateMany({
      where: { id: EXAMPLE_PRODUCT_ID, stock: { gte: 1 } },
      data: { stock: { decrement: 1 }, version: { increment: 1 } },
    });
    if (changed.count === 0) return { kind: "sold-out" } as const;
    return { kind: "ok", order: await createOrder(tx, buyer, "atomic") } as const;
  }, TRANSACTION_OPTIONS);

// ---------------------------------------------------------------------------------------------
// 3. ROW LOCK: lock the product row, then check and change it.
//    SELECT ... FOR UPDATE makes every other transaction that wants the same row WAIT until this one commits. When it is their
//    turn, they read the stock AFTER the first buyer's change, so the check is true.
// ---------------------------------------------------------------------------------------------
const placeWithRowLock = (buyer: string): Promise<OrderResult> =>
  prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ stock: number }[]>`SELECT "stock" FROM "ExampleProduct" WHERE "id" = ${EXAMPLE_PRODUCT_ID} FOR UPDATE`;
    if (!rows[0] || rows[0].stock < 1) return { kind: "sold-out" } as const; // the lock is released when the transaction ends
    await tx.exampleProduct.update({ where: { id: EXAMPLE_PRODUCT_ID }, data: { stock: { decrement: 1 }, version: { increment: 1 } } });
    return { kind: "ok", order: await createOrder(tx, buyer, "row-lock") } as const;
  }, TRANSACTION_OPTIONS);

// ---------------------------------------------------------------------------------------------
// 4. OPTIMISTIC: no lock. Read the version, and update only if the version is still the same.
//    UPDATE ... WHERE id = ? AND version = <the one I read> AND stock >= 1
//    0 rows changed means someone else changed the product after my read: read again (the stock may be gone) and retry.
// ---------------------------------------------------------------------------------------------
const MAX_ATTEMPTS = 5;

const placeOptimistic = async (buyer: string): Promise<OrderResult> => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const product = await prisma.exampleProduct.findUniqueOrThrow({ where: { id: EXAMPLE_PRODUCT_ID } });
    if (product.stock < 1) return { kind: "sold-out" };
    const result = await prisma.$transaction(async (tx) => {
      const changed = await tx.exampleProduct.updateMany({
        where: { id: EXAMPLE_PRODUCT_ID, version: product.version, stock: { gte: 1 } },
        data: { stock: { decrement: 1 }, version: { increment: 1 } },
      });
      return changed.count === 1 ? await createOrder(tx, buyer, "optimistic") : null;
    }, TRANSACTION_OPTIONS);
    if (result) return { kind: "ok", order: result };
    // Lost the race for this version: loop and read again.
  }
  return { kind: "busy" };
};

export const placeOrder = (strategy: ExampleStrategy, buyer: string): Promise<OrderResult> => {
  switch (strategy) {
    case "naive":
      return placeNaive(buyer);
    case "atomic":
      return placeAtomic(buyer);
    case "row-lock":
      return placeWithRowLock(buyer);
    case "optimistic":
      return placeOptimistic(buyer);
  }
};

// ---------------------------------------------------------------------------------------------
// State and reset
// ---------------------------------------------------------------------------------------------

/** Saves the setup (stock, strategy, number of buyers) and removes every order. Creates the product the first time. */
export const reset = (setup: { stock: number; strategy: ExampleStrategy; buyers: number }): Promise<ExampleProduct> =>
  prisma.$transaction(async (tx) => {
    await tx.exampleOrder.deleteMany({ where: { productId: EXAMPLE_PRODUCT_ID } });
    return tx.exampleProduct.upsert({
      where: { id: EXAMPLE_PRODUCT_ID },
      create: { id: EXAMPLE_PRODUCT_ID, name: "Last concert ticket", stock: setup.stock, initialStock: setup.stock, strategy: setup.strategy, buyers: setup.buyers },
      update: { stock: setup.stock, initialStock: setup.stock, strategy: setup.strategy, buyers: setup.buyers, version: 0 },
    });
  });

/** The product (created with the default setup if the demo was never started) and its orders, oldest first. */
export const state = async (): Promise<{ product: ExampleProduct; orders: ExampleOrder[] }> => {
  const product = await prisma.exampleProduct.findUnique({ where: { id: EXAMPLE_PRODUCT_ID } });
  const orders = await prisma.exampleOrder.findMany({ where: { productId: EXAMPLE_PRODUCT_ID }, orderBy: { createdAt: "asc" } });
  return { product: product ?? (await reset({ stock: 1, strategy: "naive", buyers: 5 })), orders };
};
