# Phase 8: Indexes and performance

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 7](../phase-7/README.md). Next: [phase 9](../phase-9/README.md).

**Goal:** make queries fast on realistic volume, and prove it with `EXPLAIN ANALYZE`.

**Prerequisite:** phase 7 done.

**Status:** plan only. SQL files are written when we start this phase: a load script (1M orders, 5M product views) and an index lab with before and after timings.

**Tables built:** none new. Data volume grows.

## The complete topic list for phase 8

### A. How data is stored and found
- P8-1 Heap pages, tuples, `ctid`; sequential scan; why indexes exist
- P8-2 B-tree structure; selectivity; the leftmost-prefix rule; index and sort order
- P8-3 Index cost: slower writes, disk space, bloat; when an index is ignored

### B. Index types
- P8-4 B-tree (default), hash, GIN, GiST, BRIN, SP-GiST: what each is for
- P8-5 Composite, partial, expression, covering (`INCLUDE`), unique, descending
- P8-6 `CREATE INDEX CONCURRENTLY`, `REINDEX`, `DROP INDEX`; invalid indexes
- P8-7 Finding unused and duplicate indexes (`pg_stat_user_indexes`)

### C. Reading plans
- P8-8 `EXPLAIN`, `EXPLAIN (ANALYZE, BUFFERS)`, `FORMAT JSON`; cost, rows, loops, actual time
- P8-9 Scan nodes: Seq Scan, Index Scan, Index Only Scan, Bitmap Heap/Index Scan
- P8-10 Join nodes: Nested Loop, Hash Join, Merge Join; Sort, Aggregate, Limit
- P8-11 Estimated versus actual rows; `ANALYZE`, `pg_stats`, `CREATE STATISTICS`, `default_statistics_target`

### D. Tuning queries
- P8-12 Do not wrap indexed columns in functions; sargable conditions; `LIKE 'abc%'` versus `'%abc'`
- P8-13 `EXISTS` versus `IN` versus join; `SELECT` only needed columns; `LIMIT` with the right index
- P8-14 Keyset pagination in practice
- P8-15 N+1 queries and batching with `= ANY($1)`
- P8-16 Index-only scans and the visibility map
- P8-17 Slow-query tools: `pg_stat_statements`, `log_min_duration_statement`, `auto_explain`
- P8-18 Settings that matter: `work_mem`, `shared_buffers`, `effective_cache_size`, `random_page_cost`

## Step by step

- **8.1** Load 1M orders and 5M views with `generate_series`; `ANALYZE`.
- **8.2** Pick 10 slow queries; run `EXPLAIN (ANALYZE, BUFFERS)` and record timings.
- **8.3** Add B-tree indexes (single, composite, descending, partial, expression, covering); re-measure each.
- **8.4** Leftmost-prefix experiments; show when the index is not used.
- **8.5** BRIN on `product_views.viewed_at`; hash index test.
- **8.6** Join plans: force each algorithm (`SET enable_hashjoin = off` etc.) to compare.
- **8.7** Statistics: break the estimates, then fix them with `ANALYZE` and extended statistics.
- **8.8** Keyset pagination versus offset on 1M rows.
- **8.9** `pg_stat_statements`: find the top 10 slow queries; drop unused indexes.

## Interview questions

1. How does a B-tree index speed up a lookup, and what does it cost?
2. State the leftmost-prefix rule with an example.
3. When does Postgres choose a sequential scan even though an index exists?
4. Index Scan versus Index Only Scan versus Bitmap Scan?
5. Nested loop versus hash join versus merge join: when each?
6. Estimated 1,000 rows, actual 1,000,000: what do you check?
7. Why does `WHERE lower(email) = ...` ignore a normal index, and what fixes it?
8. Partial index and covering index: one use case each.
9. Why must `CREATE INDEX CONCURRENTLY` be used on a busy table?
10. How do you find the slowest queries in production?
11. Offset paging versus keyset paging at page 10,000?
12. What are GIN, GiST and BRIN for?

## Done when
- [ ] Before and after timings recorded for each index
- [ ] You ticked P8-1 to P8-18
- [ ] You answered the 12 questions and I reviewed them
