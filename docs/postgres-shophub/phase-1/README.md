# Phase 1: Tables, types, keys, constraints

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 0](../phase-0/README.md). Next: [phase 2](../phase-2/README.md).

**Goal:** create the first two ShopHub tables (`users`, `addresses`) and understand the building blocks of every table.

**Why it matters:** every application starts here. Primary key, foreign key, constraints and data types are the most common first questions in a database interview.

**Status:** SQL written and run. Interview rounds 1 to 3 reviewed; retries open.

## Files

| File | What it is |
|---|---|
| `01_schema.sql` | Schema `shop`, extensions, tables `users` and `addresses`, indexes |
| `02_seed.sql` | 6 users and 8 addresses with edge cases |
| `03_practice.sql` | Reads, constraints that must fail, upsert, soft delete, default address switch, cascade |
| `04_ddl_lab.sql` | Scratch schema `lab`. **Must-know sections:** 1 (types), 2 (`ALTER`), 3 (sequences, identity), 5 (FK actions), 7 (composite keys), 8 (`DELETE`/`TRUNCATE`/`DROP`). Sections 4, 6, 9, 10 are optional |

## Must-know topics

- P1-1 Database, schema, table, row, column; extensions in one line (`citext`, `pgcrypto`)
- P1-2 Data types and when to use them: `INTEGER`/`BIGINT`, **`NUMERIC` for money (never float)**, `TEXT`/`VARCHAR`, `BOOLEAN`, `DATE`, **`TIMESTAMPTZ` for event times**, `UUID`, a first look at `JSONB` and `ENUM`
- P1-3 `CREATE TABLE` and `ALTER TABLE` (add, drop, rename column; set default; set `NOT NULL`; change type)
- P1-4 `DELETE` vs `TRUNCATE` vs `DROP`
- P1-5 **Constraints:** `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `DEFAULT`, `CHECK`
- P1-6 **`NULL` rules:** columns allow `NULL` by default; a `CHECK` passes on `NULL`; `UNIQUE` allows several `NULL`s
- P1-7 **Foreign key actions:** `ON DELETE CASCADE` / `RESTRICT` / `SET NULL`; what happens when you delete a parent
- P1-8 Keys: surrogate vs natural; UUID vs identity (`BIGINT`); composite primary key and composite unique
- P1-9 Auto ids: identity columns and sequences; why gaps appear after a rollback
- P1-10 **Indexes that come with keys:** primary key and unique create one automatically; **foreign keys do not**; a first look at a partial unique index
- P1-11 Design basics: one-to-many, soft delete (`deleted_at`), audit columns, store a password hash never the password
- P1-12 Error codes: `23505` unique, `23503` foreign key, `23502` not null, `23514` check
- P1-13 Basic data statements to populate: `INSERT`, `SELECT`, `UPDATE`, `DELETE`, `RETURNING`, upsert, `BEGIN`/`COMMIT`/`ROLLBACK`

## Know it exists (skip for now)

Generated columns, `CREATE DOMAIN`, `TEMP` / `UNLOGGED` tables, `CREATE TABLE AS` / `LIKE`, deferrable foreign keys, `NOT VALID` / `VALIDATE`, `OVERRIDING SYSTEM VALUE`, `COMMENT ON`.

## Steps

- **1.1** Schema and extensions (P1-1). Run the first lines of `01_schema.sql`.
- **1.2** Data types (P1-2). Run lab section 1.
- **1.3** The `users` table, column by column (P1-5, P1-6, P1-8, P1-11). Run the `users` part of `01_schema.sql`.
- **1.4** The `addresses` table: foreign key, index, partial unique index (P1-7, P1-10).
- **1.5** Seed (`02_seed.sql`) and read it.
- **1.6** Practice (`03_practice.sql`): constraints that fail, upsert, soft delete, transaction (P1-12, P1-13).
- **1.7** `ALTER` and `DELETE`/`TRUNCATE`/`DROP` (lab sections 2 and 8) (P1-3, P1-4).
- **1.8** Sequences and identity (lab section 3) (P1-9).
- **1.9** Foreign key actions and composite keys (lab sections 5 and 7) (P1-7, P1-8).

## Top interview questions

1. What is a primary key, and what two rules does Postgres enforce on it?
2. What does a foreign key guarantee? Does Postgres index it automatically?
3. `ON DELETE CASCADE` vs `RESTRICT` vs `SET NULL`; and what happens with no action specified?
4. `UNIQUE` vs `PRIMARY KEY`; can a `UNIQUE` column hold `NULL`s?
5. A `CHECK` column is left `NULL`: does the insert pass, and why?
6. Which data type for a price, and why not float?
7. `TIMESTAMPTZ` vs `TIMESTAMP`; why is `postal_code` text?
8. Soft delete vs hard delete: trade-offs and what every query must remember.
9. Which indexes does Postgres create automatically? Why index a foreign key yourself?
10. `CREATE INDEX` vs `CREATE UNIQUE INDEX`; what is a partial unique index for?
11. `DELETE` vs `TRUNCATE` vs `DROP`.
12. After a rolled-back insert, why does the next identity value skip a number?
13. What does a composite primary key `(cart_id, variant_id)` allow and forbid?
14. Which error code does a duplicate email raise, and how does an API map it to HTTP?

## Done when
- [ ] Files `01` to `03` ran; lab sections 1, 2, 3, 5, 7, 8 done
- [ ] You can explain P1-1 to P1-13 in one sentence each
- [ ] You answered the 14 questions and I reviewed them
