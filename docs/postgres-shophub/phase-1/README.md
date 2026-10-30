# Phase 1: Foundations (types, DDL, constraints, keys)

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 0](../phase-0/README.md). Next: [phase 2](../phase-2/README.md).

**Goal:** create the first two ShopHub tables (`users`, `addresses`) and learn every building block of table
design in Postgres: types, `CREATE / ALTER / DROP / TRUNCATE`, constraints, keys, sequences and identity, generated
columns, enums, domains, and composite keys.

**Prerequisite:** phase 0 done (the `shophub` database exists and you can open `psql` on it).

**Status:** SQL files written. Waiting for you to run them and answer the interview questions.

## Files in this folder

| File | What it is |
|---|---|
| `01_schema.sql` | Schema `shop`, two extensions, tables `users` and `addresses`, indexes, comments |
| `02_seed.sql` | 6 users and 8 addresses, with edge cases (no phone, inactive, soft deleted, no address) |
| `03_practice.sql` | Queries to run one at a time: reads, constraints that must fail, upsert, soft delete, default address switch, cascade |
| `04_ddl_lab.sql` | Scratch schema `lab`: types, `ALTER`, sequences, generated columns, FK actions, enums, domains, composite keys, `TRUNCATE`, other ways to create tables |

Run a file from the repo root:

```bash
docker exec -i tbn-postgres-1 psql -U postgres -d shophub -v ON_ERROR_STOP=1 < docs/postgres-shophub/phase-1/01_schema.sql
```

---

## The complete topic list for phase 1

Everything below is covered in this phase. The numbers (P1-1 ...) are used in the steps further down.

### A. Server objects
- P1-1 Database, schema, `search_path`, schema-qualified names (`shop.users`)
- P1-2 Extensions: `CREATE EXTENSION`, `\dx`, per-database scope (`citext`, `pgcrypto`)
- P1-3 `COMMENT ON TABLE / COLUMN`

### B. Data types
- P1-4 Integers: `SMALLINT`, `INTEGER`, `BIGINT`, ranges, overflow (`22003`)
- P1-5 Exact decimals `NUMERIC(p,s)` versus approximate `REAL` / `DOUBLE PRECISION`; why money is `NUMERIC`
- P1-6 Text: `TEXT`, `VARCHAR(n)`, `CHAR(n)`, padding, length limits (`22001`), `CITEXT`
- P1-7 `BOOLEAN` (true, false, `NULL`)
- P1-8 Date and time: `DATE`, `TIME`, `TIMESTAMP`, `TIMESTAMPTZ`, `INTERVAL`, time zones, date arithmetic
- P1-9 `UUID` and `gen_random_uuid()`
- P1-10 First look at `JSONB` and arrays (deep dive in phase 9)
- P1-11 `ENUM` types, ordering, `ALTER TYPE ... ADD VALUE`
- P1-12 `CREATE DOMAIN` (a reusable type with a rule)
- P1-13 Types to know exist: `BYTEA`, `INET/CIDR`, `MONEY` (avoid), range types (phase 9)
- P1-14 Casting basics (`::`, `CAST`), `NULL` as "unknown"

### C. DDL statements
- P1-15 `CREATE TABLE`: column constraints, table constraints, `IF NOT EXISTS`
- P1-16 `CREATE TABLE ... (LIKE ...)`, `CREATE TABLE ... AS`, `TEMP` and `UNLOGGED` tables
- P1-17 `ALTER TABLE`: add / drop / rename column, set / drop default, set / drop `NOT NULL`, change type with `USING`, rename table, add / drop constraint, `IF [NOT] EXISTS`
- P1-18 `DROP TABLE / SCHEMA` and `CASCADE`; `DELETE` versus `TRUNCATE` versus `DROP`; `TRUNCATE ... RESTART IDENTITY`

### D. Constraints and keys
- P1-19 `NOT NULL`, `DEFAULT`
- P1-20 `UNIQUE` (and `NULL`s in a unique column), named constraints
- P1-21 `CHECK`, including regular expressions, and how `NULL` passes a `CHECK`
- P1-22 `PRIMARY KEY`; surrogate versus natural keys; UUID versus `BIGINT` identity
- P1-23 `FOREIGN KEY`: `REFERENCES`, to a primary key or a unique column, `ON DELETE / ON UPDATE` (`CASCADE`, `RESTRICT`, `SET NULL`, `NO ACTION`), `DEFERRABLE INITIALLY DEFERRED`
- P1-24 Composite primary key, composite unique key
- P1-25 `NOT VALID` then `VALIDATE CONSTRAINT`

### E. Generated values
- P1-26 Identity columns (`GENERATED ALWAYS` / `BY DEFAULT`), `OVERRIDING SYSTEM VALUE`
- P1-27 Sequences: `CREATE SEQUENCE`, `nextval`, `currval`, `setval`, gaps after rollback
- P1-28 Generated (computed) columns `GENERATED ALWAYS AS (...) STORED`

### F. Indexes that come with keys
- P1-29 Indexes created automatically (primary key, unique)
- P1-30 Foreign key columns are not indexed automatically; `CREATE INDEX`
- P1-31 Partial unique index (`WHERE is_default`)
- P1-32 Reading `\d` output: columns, defaults, indexes, constraints, referenced-by

### G. First queries
- P1-33 `INSERT` (multi-row, `INSERT ... SELECT`), `RETURNING`, upsert (`ON CONFLICT`)
- P1-34 `SELECT` with `WHERE`, `ORDER BY`, `LEFT JOIN`, `GROUP BY`, `NOT EXISTS`
- P1-35 `UPDATE`, `DELETE`, soft delete
- P1-36 `BEGIN`, `COMMIT`, `ROLLBACK`

### H. Design
- P1-37 One-to-many (user has many addresses)
- P1-38 Soft delete (`deleted_at`) versus hard delete
- P1-39 Audit columns (`created_at`, `updated_at`)
- P1-40 Passwords: store a bcrypt hash (`crypt`, `gen_salt`), never the password
- P1-41 Normalising input (case-insensitive email, trimmed names, validated phone and PIN code)

### I. Errors
- P1-42 `SQLSTATE` codes: `22001`, `22003`, `22P02`, `23502`, `23503`, `23505`, `23514`, `428C9`

---

## Step by step

Do the steps in order. Each says what to read, what to run, what to try, and what you should be able to say after.

### Step 1.1: schema and extensions (P1-1, P1-2, P1-3)
- Read the first lines of `01_schema.sql`.
- Run by hand in `psql`: `CREATE SCHEMA IF NOT EXISTS shop;` `CREATE EXTENSION IF NOT EXISTS citext;` `CREATE EXTENSION IF NOT EXISTS pgcrypto;`, then `\dn` and `\dx`.
- Try: run `CREATE SCHEMA shop;` again without `IF NOT EXISTS` and read the error.
- You can say: what a schema is, why extensions are per database, what `IF NOT EXISTS` does.

### Step 1.2: data types (P1-4 to P1-14)
- Run section 1 of `04_ddl_lab.sql` (type tour).
- Try the three "FAILS" lines and write down each error code. Compare `0.1 + 0.2 = 0.3` for float and numeric. Change the session time zone and watch `TIMESTAMPTZ` move while `TIMESTAMP` does not.
- You can say: which type for money, ids, emails, flags, event times; why `TIMESTAMPTZ`.

### Step 1.3: the `users` table, column by column (P1-15, P1-19 to P1-22, P1-26, P1-40, P1-41)
- Run the `users` part of `01_schema.sql`, then `\d shop.users`.
- Read each column against this table:

| Column | Type and rules | Why |
|---|---|---|
| `id` | `UUID PRIMARY KEY DEFAULT gen_random_uuid()` | Unique identity, generated, hard to guess |
| `email` | `CITEXT NOT NULL UNIQUE` | Required, unique, case-insensitive |
| `full_name` | `TEXT NOT NULL CHECK (length(trim(full_name)) > 0)` | Required, not only spaces |
| `phone` | `TEXT CHECK (phone ~ '^\+?[0-9]{10,15}$')` | Optional; `NULL` passes a `CHECK` |
| `password_hash` | `TEXT NOT NULL` | A hash, never the password |
| `is_active` | `BOOLEAN NOT NULL DEFAULT true` | Account on / off |
| `created_at`, `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Audit columns |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` live, a date = soft deleted |

- Try: insert a user with no email, a duplicate email in other letter case, a name of spaces, and a bad phone number. Read each error.

### Step 1.4: the `addresses` table, foreign keys and indexes (P1-23, P1-29 to P1-32, P1-37)
- Run the `addresses` part of `01_schema.sql`, then `\d shop.addresses` and `\di shop.*`.
- Read: `REFERENCES shop.users (id) ON DELETE CASCADE`, the plain index on `user_id`, the partial unique index `WHERE is_default`.
- Try: insert an address for a user id that does not exist; set two defaults for one user.
- You can say: why a foreign key column needs its own index, and what the partial index enforces.

### Step 1.5: seed the data (P1-33, P1-40)
- Run `02_seed.sql`. Expected last line: 6 users, 8 addresses.
- Read: `INSERT ... SELECT ... FROM (VALUES ...)`, the join that looks up each user's id by email, `crypt('Test@1234', gen_salt('bf'))`.
- You can say: why Kiran, Divya and Arjun exist (they are the edge cases for later queries).

### Step 1.6: practise queries (P1-33 to P1-36, P1-38, P1-42)
- Run `03_practice.sql` one statement at a time, in its six parts.
- Uncomment the "must fail" tests one at a time and match each to its error code.
- You can say: how upsert, `RETURNING`, soft delete, transaction and cascade behave.

### Step 1.7: changing and removing things (P1-17, P1-18)
- Run sections 2 and 8 of `04_ddl_lab.sql`.
- Try: `SET NOT NULL` on a column that has `NULL`s; `TYPE INTEGER` without `USING`.
- You can say: every `ALTER TABLE` action used, and `DELETE` versus `TRUNCATE` versus `DROP`.

### Step 1.8: sequences, identity and generated columns (P1-26 to P1-28)
- Run sections 3 and 4 of `04_ddl_lab.sql`.
- Try: insert your own id into a `GENERATED ALWAYS` column; roll back an insert and see the gap.
- You can say: why ids have gaps, and why you cannot write to a generated column.

### Step 1.9: foreign key actions, enums, domains, composite keys (P1-11, P1-12, P1-23, P1-24)
- Run sections 5, 6 and 7 of `04_ddl_lab.sql`.
- Try: delete a parent under `RESTRICT`; insert an invalid enum value; insert a duplicate composite key; use the upsert on a composite key.
- You can say: `CASCADE` versus `RESTRICT` versus `SET NULL`, and what a composite key forbids.

### Step 1.10: other ways to create tables, and constraint tricks (P1-16, P1-20, P1-23, P1-25, P1-3)
- Run section 9 of `04_ddl_lab.sql`.
- Read: `LIKE`, `CREATE TABLE AS`, `TEMP`, `UNLOGGED`, named constraints in error messages, `NOT VALID` then `VALIDATE`, `DEFERRABLE INITIALLY DEFERRED`, a foreign key to a unique column, `IF [NOT] EXISTS`.
- You can say: when a deferred foreign key helps, and why `NOT VALID` is used on big tables.

### Step 1.11: clean up the lab
```sql
DROP SCHEMA lab CASCADE;
```
`shop.users` and `shop.addresses` stay: later phases build on them.

---

## Interview questions (answer in chat, I will review them)

1. What is a primary key, and what two rules does Postgres enforce on it?
2. What does a foreign key guarantee, and does Postgres create an index on the foreign key column automatically?
3. `ON DELETE CASCADE` versus `RESTRICT` versus `SET NULL`: what does each do, and when is `CASCADE` a bad choice?
4. `UNIQUE` versus `PRIMARY KEY`: differences? Can a `UNIQUE` column hold `NULL`s?
5. A `CHECK (phone ~ '...')` column is left `NULL`. Does the insert pass or fail, and why?
6. What is a partial unique index, and what rule did we enforce with one in `addresses`?
7. Why `CITEXT` for email instead of `TEXT`?
8. Soft delete versus hard delete: trade-offs, and what must every query remember after soft delete?
9. What do `RETURNING` and `ON CONFLICT (email) DO UPDATE` do?
10. Why `TIMESTAMPTZ` and not `TIMESTAMP`, and why is `postal_code` text and not an integer?
11. Which error code does a duplicate email raise, and how would your API turn it into an HTTP status?
12. Why did we clear the old default address first, inside a transaction?
13. `NUMERIC` versus `DOUBLE PRECISION`: which for a price, and why does `0.1 + 0.2 = 0.3` differ?
14. `TEXT` versus `VARCHAR(n)` versus `CHAR(n)` in Postgres?
15. After a rolled-back insert, why does the next identity value skip a number?
16. `GENERATED ALWAYS` versus `GENERATED BY DEFAULT`: what changes when you insert your own id?
17. What does a composite primary key `(cart_id, variant_id)` allow and forbid?
18. `DELETE` versus `TRUNCATE` versus `DROP`: what does each remove, and which resets the identity counter?
19. What does `ALTER COLUMN ... TYPE INTEGER USING age::integer` do, and when is `USING` required?
20. What is a stored generated column, and can you insert a value into it?
21. What does `ADD CONSTRAINT ... NOT VALID` followed by `VALIDATE CONSTRAINT` achieve?
22. What is a `DEFERRABLE INITIALLY DEFERRED` foreign key, and when does it help?
23. `CREATE TABLE ... (LIKE ...)` versus `CREATE TABLE ... AS`: what is copied by each?
24. What are `TEMP` and `UNLOGGED` tables, and what is each good for?

## Done when
- [ ] `01_schema.sql` and `02_seed.sql` ran with no errors
- [ ] You ran every query in `03_practice.sql` and explained each "must fail" error
- [ ] You ran all sections of `04_ddl_lab.sql` and cleaned up with `DROP SCHEMA lab CASCADE`
- [ ] You ticked every topic P1-1 to P1-42 (can explain it in one sentence)
- [ ] You answered the 24 questions and I reviewed them
