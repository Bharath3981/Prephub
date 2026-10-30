# Phase 11: Programmability (views, functions, procedures, triggers)

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 10](../phase-10/README.md). Next: [phase 12](../phase-12/README.md).

**Goal:** put logic inside the database where it belongs: views, functions, procedures, and especially triggers.

**Prerequisite:** phase 10 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `audit_log`, `outbox_events`; objects: views, `co_purchases`, helper functions, triggers.

## The complete topic list for phase 11

### A. Views
- P11-1 `CREATE [OR REPLACE] VIEW`, hiding joins, security with views, `DROP VIEW`
- P11-2 Updatable views, `WITH [CASCADED | LOCAL] CHECK OPTION`, `security_barrier`, `security_invoker` (Postgres 15)
- P11-3 Materialized views basics (deep dive in phase 12)

### B. Functions
- P11-4 SQL functions and PL/pgSQL functions; `CREATE [OR REPLACE] FUNCTION`
- P11-5 Parameters: `IN`, `OUT`, `INOUT`, `DEFAULT` values, named arguments, `VARIADIC`
- P11-6 Return types: scalar, `RETURNS TABLE`, `SETOF`, composite, `void`
- P11-7 Volatility `IMMUTABLE / STABLE / VOLATILE`, `STRICT`, `COST`, `PARALLEL`
- P11-8 `SECURITY INVOKER` versus `SECURITY DEFINER` (and `search_path` safety)
- P11-9 PL/pgSQL: `DECLARE`, variables, `IF`, `CASE`, `LOOP`, `WHILE`, `FOR ... IN SELECT`, `RETURN QUERY`, `PERFORM`, `SELECT INTO`, `FOUND`
- P11-10 Errors: `RAISE NOTICE / EXCEPTION`, `EXCEPTION WHEN ... THEN`, `GET STACKED DIAGNOSTICS`, `SQLSTATE`
- P11-11 Dynamic SQL: `EXECUTE`, `format()` with `%I` and `%L`, `USING`; injection risk

### C. Procedures and cursors
- P11-12 `CREATE PROCEDURE`, `CALL`, transaction control (`COMMIT` / `ROLLBACK` inside)
- P11-13 Anonymous blocks `DO $$ ... $$`
- P11-14 Cursors: `DECLARE`, `FETCH`, `CLOSE`, `FOR` loops for batch work

### D. Triggers
- P11-15 Trigger function (`RETURNS trigger`), `CREATE TRIGGER`, `DROP TRIGGER`, enable and disable
- P11-16 `BEFORE`, `AFTER`, `INSTEAD OF`; row level (`FOR EACH ROW`) versus statement level
- P11-17 `NEW`, `OLD`, `TG_OP`, `TG_TABLE_NAME`, `TG_WHEN`; returning `NEW`, `OLD` or `NULL`
- P11-18 `WHEN (condition)`, `UPDATE OF column`, transition tables (`REFERENCING NEW TABLE AS ...`)
- P11-19 Constraint triggers; event triggers (DDL) for logging schema changes
- P11-20 Uses: `updated_at`, status history, audit log with `JSONB`, rating counters, stock movements
- P11-21 Pitfalls: recursion, several triggers' order (alphabetical), performance, hidden logic, bulk loads

### E. Messaging and extensions
- P11-22 `LISTEN`, `NOTIFY`, `pg_notify`; limits (payload size, not durable)
- P11-23 Outbox pattern with `SKIP LOCKED`
- P11-24 Extensions: `pgcrypto`, `uuid-ossp`, `pg_trgm`, `btree_gist`, `postgres_fdw`; foreign data wrappers; rules (know they exist)

## Step by step

- **11.1** Views for sellers and for reporting. (P11-1, P11-2)
- **11.2** SQL functions, then PL/pgSQL functions with all parameter and return styles. (P11-4 to P11-9)
- **11.3** Errors and dynamic SQL. (P11-10, P11-11)
- **11.4** Procedures, `DO` blocks, cursors. (P11-12 to P11-14)
- **11.5** Triggers one by one: `updated_at`, status history, rating counter. (P11-15 to P11-18, P11-20)
- **11.6** `audit_log` trigger with `JSONB` diff; transition tables for statement triggers. (P11-18, P11-20)
- **11.7** Trigger pitfalls on purpose: recursion and bulk load. (P11-21)
- **11.8** `LISTEN/NOTIFY` and the outbox queue. (P11-22, P11-23)
- **11.9** Event trigger logging DDL; extensions tour. (P11-19, P11-24)

## Interview questions

1. View versus materialized view?
2. SQL function versus PL/pgSQL function versus procedure?
3. What do `IMMUTABLE`, `STABLE` and `VOLATILE` mean, and why do they matter?
4. `SECURITY DEFINER`: risks and how to make it safe?
5. `BEFORE` versus `AFTER` trigger: when each?
6. Row-level versus statement-level trigger?
7. What are `NEW` and `OLD`, and what must a `BEFORE` trigger return?
8. How would you keep `updated_at` current, and a full audit log?
9. What problems do triggers cause (recursion, performance, hidden logic)?
10. How does `format('%I', x)` protect dynamic SQL?
11. What is `LISTEN/NOTIFY` good for, and why is it not a queue?
12. What is the outbox pattern, and why use `SKIP LOCKED`?

## Done when
- [ ] Every object type created and tested
- [ ] You ticked P11-1 to P11-24
- [ ] You answered the 12 questions and I reviewed them
