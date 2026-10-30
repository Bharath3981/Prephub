# Phase 6: Subqueries, CTEs, recursion, window functions

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 5](../phase-5/README.md). Next: [phase 7](../phase-7/README.md).

**Goal:** solve multi-step and per-group problems (top N per group, running totals, trees, recommendations).

**Prerequisite:** phase 5 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `reviews` (`UNIQUE (user_id, product_id)`, rating `CHECK`), `review_votes`, `product_views`.

## The complete topic list for phase 6

### A. Subqueries
- P6-1 Scalar subquery (one value), in `SELECT`, `WHERE`, `SET`
- P6-2 `IN` / `NOT IN` subquery
- P6-3 `EXISTS` / `NOT EXISTS` and why they are `NULL`-safe
- P6-4 `ANY` / `ALL` with a subquery
- P6-5 Correlated subquery; subquery in `FROM` (derived table); `LATERAL` recap
- P6-6 Subquery versus join: when each is clearer or faster

### B. Common Table Expressions
- P6-7 `WITH name AS (...)`, several CTEs, referencing earlier CTEs
- P6-8 `MATERIALIZED` / `NOT MATERIALIZED`
- P6-9 Data-modifying CTEs (`WITH ins AS (INSERT ... RETURNING ...)`)
- P6-10 `WITH RECURSIVE`: category tree, breadcrumb path, depth, cycle protection

### C. Window functions
- P6-11 `OVER ()`, `PARTITION BY`, `ORDER BY` inside `OVER`
- P6-12 Ranking: `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `PERCENT_RANK`, `CUME_DIST`, `NTILE`
- P6-13 Value functions: `LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`, `NTH_VALUE`
- P6-14 Aggregates as window functions: running total, moving average, share of total
- P6-15 Frames: `ROWS`, `RANGE`, `GROUPS BETWEEN ... AND ...`, default frame trap with `LAST_VALUE`
- P6-16 The `WINDOW` clause (named windows); window functions in `ORDER BY`; why not in `WHERE`

### D. Patterns
- P6-17 Top N per group; latest row per group; deduplication with `ROW_NUMBER`
- P6-18 Month-over-month growth; running revenue; gaps and islands
- P6-19 "Customers also bought": self join on order items
- P6-20 Average rating and review counts; one review per user per product

## Step by step

- **6.1** Create `reviews`, `review_votes`, `product_views`; seed them. (P6-20)
- **6.2** Subqueries in every position. (P6-1 to P6-6)
- **6.3** CTEs and data-modifying CTEs. (P6-7 to P6-9)
- **6.4** Recursive CTE for categories. (P6-10)
- **6.5** Window basics: ranking functions. (P6-11, P6-12)
- **6.6** Value functions and frames. (P6-13, P6-15)
- **6.7** Running totals and moving averages. (P6-14, P6-18)
- **6.8** Patterns: top N per group, dedupe, also bought. (P6-17, P6-19)

## Interview questions

1. `IN` versus `EXISTS`: difference, and the `NOT IN` + `NULL` trap?
2. Correlated subquery: what does it cost?
3. CTE versus subquery versus temp table?
4. What is `MATERIALIZED` for in a CTE?
5. How does a recursive CTE work, and how do you stop an infinite loop?
6. `GROUP BY` versus window function?
7. `ROW_NUMBER` versus `RANK` versus `DENSE_RANK`?
8. Why can `LAST_VALUE` give surprising results with the default frame?
9. `ROWS` versus `RANGE` frames?
10. Write "top 3 products per category" and "latest order per user".
11. How do you deduplicate rows with a window function?
12. Why can't window functions go in `WHERE`, and what do you do instead?

## Done when
- [ ] New tables and seed ran
- [ ] You ticked P6-1 to P6-20
- [ ] You answered the 12 questions and I reviewed them
