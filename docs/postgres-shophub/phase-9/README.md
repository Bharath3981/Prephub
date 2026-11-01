# Phase 9: Transactions and concurrency

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 8](../phase-8/README.md). Next: [phase 10](../phase-10/README.md).

**Goal:** keep data correct when many users act at once: stock, payments, double clicks, retries.

**Why it matters:** ACID, isolation levels and "two users buy the last item" are among the most asked backend interview topics, and the bugs they prevent are expensive.

**Status:** plan only. SQL files written when we start. You will need two `psql` windows open at the same time.

**Tables built:** `warehouses`, `inventory` (composite PK `(variant_id, warehouse_id)`, `CHECK (quantity >= 0)`), `inventory_movements`.

## Must-know topics

- P9-1 `BEGIN`, `COMMIT`, `ROLLBACK`; autocommit; a failed statement aborts the transaction
- P9-2 **ACID** in plain words with an example each (atomicity, consistency, isolation, durability)
- P9-3 **MVCC** idea: readers do not block writers; snapshots
- P9-4 **Isolation levels:** read committed (default), repeatable read, serializable; the anomalies each prevents (dirty read, non-repeatable read, phantom read, lost update)
- P9-5 **The race condition:** two users buy the last item
- P9-6 **Fixes:** atomic conditional update (`SET qty = qty - 1 WHERE qty > 0`), `SELECT ... FOR UPDATE`, optimistic locking (`version` column), unique constraint
- P9-7 **Deadlocks:** how they form, lock ordering, error `40P01`
- P9-8 Serialization failures (`40001`) and the retry loop
- P9-9 **Idempotency keys** so a retried payment is not charged twice
- P9-10 Keep transactions short; long ones hold locks and cause bloat
- P9-11 Seeing locks: `pg_stat_activity` (find the blocker)

## Know it exists (skip for now)

`SAVEPOINT`, `FOR SHARE` / `NOWAIT` / `SKIP LOCKED` (job queues), advisory locks, table lock modes, `lock_timeout` and other timeouts, two-phase commit.

## Steps

- **9.1** Create inventory tables; seed stock.
- **9.2** Transactions: commit, rollback, an error mid-transaction. (P9-1)
- **9.3** Reproduce the lost update with two windows; fix it three ways. (P9-5, P9-6)
- **9.4** Reproduce each isolation anomaly. (P9-3, P9-4)
- **9.5** Cause and fix a deadlock. (P9-7)
- **9.6** Retry loop and idempotent payment. (P9-8, P9-9)
- **9.7** The place-order transaction: reserve stock, create order, create payment.
- **9.8** Query practice: 6 real-world questions.

## Top interview questions

1. What does ACID mean, with an example of each letter?
2. What is MVCC and why do readers not block writers?
3. Name the isolation levels and the anomaly each prevents. What is Postgres's default?
4. Two users buy the last item: show three fixes.
5. `SELECT ... FOR UPDATE` vs optimistic locking: trade-offs.
6. What is a deadlock and how do you prevent it?
7. What is a serialization failure and what must the application do?
8. How does an idempotency key stop a double payment?
9. Why are long transactions harmful?
10. How do you find who is blocking a query?

## Done when
- [ ] Each race reproduced and fixed
- [ ] You can explain P9-1 to P9-11
- [ ] You answered the 10 questions and I reviewed them
