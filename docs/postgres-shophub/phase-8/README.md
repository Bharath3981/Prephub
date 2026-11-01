# Phase 8: Indexes and query performance

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 7](../phase-7/README.md). Next: [phase 9](../phase-9/README.md).

**Goal:** make queries fast on realistic volume, and prove it with `EXPLAIN ANALYZE`.

**Why it matters:** "why is my query slow?" is the most common real-world and interview database question.

**Status:** plan only. SQL files written when we start: a load script (1M orders, 5M product views) and an index lab with before and after timings. Reading plans was already started in phase 2 practice.

## Must-know topics

- P8-1 What an index is and why it is fast: sorted structure, **B-tree** lookup in a few steps
- P8-2 Cost of an index: slower writes, disk space; when Postgres ignores one
- P8-3 **Composite index and the leftmost-prefix rule**
- P8-4 **Indexes you must create yourself:** foreign key columns, columns used in `WHERE`, `JOIN`, `ORDER BY`
- P8-5 Unique index, **partial index**, expression index (`lower(email)`), covering index (`INCLUDE`)
- P8-6 **`EXPLAIN` and `EXPLAIN (ANALYZE)`:** Seq Scan vs Index Scan vs Bitmap Scan; nested loop, hash join, merge join; estimated vs actual rows
- P8-7 **Statistics:** `ANALYZE`, why bad estimates give bad plans (we saw `rows=970` for 5 rows)
- P8-8 **Sargability:** do not wrap an indexed column in a function; `LIKE 'abc%'` vs `LIKE '%abc'`
- P8-9 **N+1 queries** and batching with `= ANY(...)`, `IN`, or a join
- P8-10 **Keyset pagination** at scale vs `OFFSET`
- P8-11 Finding slow queries: `pg_stat_statements`, slow query log (concept)
- P8-12 Index types in one line each: B-tree (default), **GIN** (JSONB, full-text, arrays), GiST, BRIN, hash

## Know it exists (skip for now)

`CREATE INDEX CONCURRENTLY` details, `REINDEX`, index-only scan internals, SP-GiST, `CREATE STATISTICS`, `work_mem` and other tuning settings.

## Steps

- **8.1** Load 1M orders and 5M views; `ANALYZE`.
- **8.2** Pick 8 slow queries; record `EXPLAIN (ANALYZE)` timings. (P8-6)
- **8.3** Add single, composite, partial and expression indexes; re-measure. (P8-3 to P8-5)
- **8.4** Leftmost-prefix and sargability experiments. (P8-3, P8-8)
- **8.5** Statistics: break and fix estimates. (P8-7)
- **8.6** N+1 and keyset pagination demos. (P8-9, P8-10)
- **8.7** `pg_stat_statements` tour. (P8-11)
- **8.8** Query practice: 8 real-world questions.

## Top interview questions

1. What is an index and how does a B-tree lookup work? What does it cost?
2. State the leftmost-prefix rule with an example.
3. Does Postgres index foreign keys automatically? Why index them?
4. When does Postgres choose a sequential scan even with an index?
5. Seq Scan vs Index Scan vs Bitmap Scan.
6. Nested loop vs hash join vs merge join.
7. A query is slow: what are your first five steps?
8. Why does `WHERE lower(email) = ...` ignore a plain index, and what fixes it?
9. What is the N+1 problem and how do you fix it?
10. Offset vs keyset pagination at page 10,000.
11. What are GIN, GiST and BRIN for?

## Done when
- [ ] Before and after timings recorded
- [ ] You can explain P8-1 to P8-12
- [ ] You answered the 11 questions and I reviewed them
