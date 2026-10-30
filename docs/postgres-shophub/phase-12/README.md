# Phase 12: Scale (partitioning, materialized views, bulk loading, maintenance)

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 11](../phase-11/README.md). Next: [phase 13](../phase-13/README.md).

**Goal:** keep very large tables fast and healthy.

**Prerequisite:** phase 11 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** partitioned `product_views` and `inventory_movements` (by month); materialized views `daily_sales` and `co_purchases`.

## The complete topic list for phase 12

### A. Partitioning
- P12-1 Why partition: pruning, fast deletes of old data, maintenance on smaller pieces
- P12-2 Declarative partitioning: `PARTITION BY RANGE / LIST / HASH`, `CREATE TABLE ... PARTITION OF`, default partition
- P12-3 Primary keys and unique indexes must include the partition key; indexes on partitions
- P12-4 Partition pruning in `EXPLAIN`; `ATTACH PARTITION`, `DETACH PARTITION [CONCURRENTLY]`, dropping old months
- P12-5 Migrating an existing table to a partitioned one
- P12-6 Table inheritance (older approach, awareness) and partitionwise joins

### B. Materialized views
- P12-7 `CREATE MATERIALIZED VIEW`, `REFRESH MATERIALIZED VIEW [CONCURRENTLY]` (needs a unique index), `WITH NO DATA`
- P12-8 When to use them (reports, recommendations) and their staleness trade-off

### C. Bulk loading
- P12-9 `COPY` performance, batching inserts, multi-row inserts versus single
- P12-10 `UNLOGGED` tables, dropping and recreating indexes and constraints around a load, `ANALYZE` after a load
- P12-11 Generating large test data with `generate_series`

### D. Maintenance and health
- P12-12 MVCC bloat; `VACUUM`, `VACUUM FULL`, `VACUUM (ANALYZE, VERBOSE)`, autovacuum and its settings
- P12-13 `fillfactor`, HOT updates, `REINDEX`, `CLUSTER`
- P12-14 Table and index sizes: `pg_relation_size`, `pg_total_relation_size`, `pg_size_pretty`
- P12-15 Transaction id wraparound (what it is, how autovacuum prevents it)
- P12-16 Parallel query, memory settings (`work_mem`, `maintenance_work_mem`), `pg_stat_user_tables`
- P12-17 Foreign data wrappers (`postgres_fdw`) and archiving old data

## Step by step

- **12.1** Create the partitioned tables; load 5M rows. (P12-1 to P12-3, P12-9 to P12-11)
- **12.2** Prune demo with `EXPLAIN`; add next month; detach and drop the oldest. (P12-4)
- **12.3** Migrate an existing table into partitions. (P12-5)
- **12.4** Materialized views: build, refresh, concurrent refresh. (P12-7, P12-8)
- **12.5** Bloat lab: update many rows, measure size, vacuum. (P12-12 to P12-14)
- **12.6** Tune autovacuum for a hot table; inspect `pg_stat_user_tables`. (P12-12, P12-16)
- **12.7** FDW example and archive pattern. (P12-17)

## Interview questions

1. Why partition a table, and what are the three methods?
2. What is partition pruning?
3. Why must the partition key be part of the primary key?
4. How do you drop one month of data instantly?
5. Materialized view versus view; what does `CONCURRENTLY` need?
6. What is bloat, and why does `UPDATE` cause it?
7. `VACUUM` versus `VACUUM FULL`?
8. What does autovacuum do, and what happens if it is too slow?
9. How do you load millions of rows fast?
10. What is transaction id wraparound?

## Done when
- [ ] Partitions, materialized views, and a vacuum experiment done
- [ ] You ticked P12-1 to P12-17
- [ ] You answered the 10 questions and I reviewed them
