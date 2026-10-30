# Phase 10: Transactions and concurrency

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 9](../phase-9/README.md). Next: [phase 11](../phase-11/README.md).

**Goal:** keep data correct when many users act at once: stock, payments, double clicks, retries.

**Prerequisite:** phase 9 done. You will need two `psql` windows open at the same time.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `warehouses`, `inventory` (composite primary key `(variant_id, warehouse_id)`, `CHECK (quantity >= 0)`), `inventory_movements`.

## The complete topic list for phase 10

### A. Transaction basics
- P10-1 `BEGIN`, `COMMIT`, `ROLLBACK`, autocommit, `SAVEPOINT`, `ROLLBACK TO`, `RELEASE`
- P10-2 ACID: atomicity, consistency, isolation, durability; the write-ahead log (WAL) in one line
- P10-3 Failed statement aborts the transaction (`25P02`); `ON_ERROR_ROLLBACK`
- P10-4 `statement_timeout`, `lock_timeout`, `idle_in_transaction_session_timeout`

### B. MVCC and isolation
- P10-5 MVCC: row versions, `xmin` / `xmax`, snapshots, readers do not block writers
- P10-6 Anomalies: dirty read, non-repeatable read, phantom read, lost update, write skew
- P10-7 Levels: `READ COMMITTED` (default), `REPEATABLE READ`, `SERIALIZABLE`; what Postgres really does (no dirty reads even at the lowest level)
- P10-8 Serialization failures (`40001`) and retry loops

### C. Locking
- P10-9 Row locks: `SELECT ... FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE`; `NOWAIT`; `SKIP LOCKED`
- P10-10 Table locks and `LOCK TABLE` modes; which statements take which
- P10-11 Advisory locks (`pg_advisory_lock`, `pg_advisory_xact_lock`)
- P10-12 Inspecting: `pg_locks`, `pg_stat_activity`, `pg_blocking_pids`, cancelling with `pg_cancel_backend`
- P10-13 Deadlocks: how they form, detection, error `40P01`, lock ordering

### D. Patterns for correctness
- P10-14 Atomic conditional update (`SET qty = qty - 1 WHERE qty > 0`)
- P10-15 Pessimistic locking (`FOR UPDATE`) versus optimistic locking (`version` column)
- P10-16 Unique constraints as locks; `INSERT ... ON CONFLICT` for idempotency
- P10-17 Idempotency keys for payments; exactly-once effects; retries
- P10-18 Job queue with `FOR UPDATE SKIP LOCKED`
- P10-19 Long transactions: bloat, held locks, blocked vacuum

## Step by step

- **10.1** Create inventory tables; seed stock.
- **10.2** Transactions, savepoints, errors inside a transaction. (P10-1 to P10-4)
- **10.3** Reproduce lost update with two windows; fix with each pattern. (P10-14, P10-15)
- **10.4** Isolation levels: reproduce non-repeatable read and phantom; see `REPEATABLE READ` and `SERIALIZABLE` behaviour. (P10-5 to P10-8)
- **10.5** Row locks, `NOWAIT`, `SKIP LOCKED`. (P10-9, P10-18)
- **10.6** Cause and read a deadlock; fix with lock ordering. (P10-13)
- **10.7** Observe locks in `pg_locks` and `pg_stat_activity`. (P10-12)
- **10.8** Place-order transaction: reserve stock, create order and items, create payment with idempotency key. (P10-16, P10-17)
- **10.9** Advisory locks and timeouts. (P10-4, P10-11)

## Interview questions

1. What does ACID mean, with an example of each letter?
2. What is MVCC, and why do readers not block writers?
3. Name the isolation levels and the anomaly each prevents. What is Postgres's default?
4. Two users buy the last item: show three fixes.
5. `SELECT ... FOR UPDATE` versus optimistic locking: trade-offs?
6. What is `SKIP LOCKED` for?
7. What is a deadlock, and how do you prevent it?
8. What is a serialization failure, and what must the application do?
9. How does an idempotency key stop a double payment?
10. Why are long transactions harmful?
11. How do you find who is blocking a query?
12. What does `lock_timeout` protect against?

## Done when
- [ ] Each race reproduced and fixed
- [ ] You ticked P10-1 to P10-19
- [ ] You answered the 12 questions and I reviewed them
