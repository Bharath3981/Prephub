# Phase 6: CTEs and window functions

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 5](../phase-5/README.md). Next: [phase 7](../phase-7/README.md).

**Goal:** solve multi-step and per-group problems: top N per group, the Nth highest, running totals, trees, de-duplication.

**Why it matters:** "second highest salary", "top 3 products per category" and "remove duplicates" are classic interview coding questions, and real reports need them.

**Status:** plan only. SQL files written when we start.

**Tables built:** `reviews` (`UNIQUE (user_id, product_id)`, rating `CHECK`), `product_views`.

## Must-know topics

- P6-1 **CTE** (`WITH name AS (...)`) for readable multi-step queries; CTE vs subquery vs temp table
- P6-2 **Recursive CTE** (category tree, breadcrumb path, depth) and how to stop an infinite loop
- P6-3 **Window functions:** `OVER (PARTITION BY ... ORDER BY ...)`; window vs `GROUP BY`
- P6-4 **`ROW_NUMBER`, `RANK`, `DENSE_RANK`** and their differences
- P6-5 `LAG` / `LEAD` (compare with the previous row), `FIRST_VALUE`
- P6-6 Aggregates as windows: **running total**, share of total, moving average
- P6-7 **Patterns:** top N per group, latest row per group, Nth highest value, **delete duplicates** with `ROW_NUMBER`
- P6-8 Why window functions cannot go in `WHERE` (wrap in a subquery or CTE)
- P6-9 Review rules: one review per user per product, average rating

## Know it exists (skip for now)

Frame clauses (`ROWS BETWEEN`), `NTILE`, `PERCENT_RANK`, `CUME_DIST`, `NTH_VALUE`, the `WINDOW` clause, `MATERIALIZED` CTEs, data-modifying CTEs, `LATERAL`, `DISTINCT ON` (shortcut for top 1 per group).

## Steps

- **6.1** Create `reviews` and `product_views`; seed. (P6-9)
- **6.2** CTEs. (P6-1)
- **6.3** Recursive CTE on categories. (P6-2)
- **6.4** Ranking functions. (P6-3, P6-4)
- **6.5** `LAG` / `LEAD` and running totals. (P6-5, P6-6)
- **6.6** Patterns: top N, Nth highest, dedupe. (P6-7, P6-8)
- **6.7** Query practice: 10 real-world questions.

## Top interview questions

1. `GROUP BY` vs a window function.
2. `ROW_NUMBER` vs `RANK` vs `DENSE_RANK`.
3. Write "second highest price" and "top 3 products per category".
4. How do you delete duplicate rows and keep one?
5. CTE vs subquery: differences and when to use each.
6. How does a recursive CTE work, and how do you stop an infinite loop?
7. How do you compute a running total or month-over-month growth?
8. Why can't you use a window function in `WHERE`?

## Done when
- [ ] New tables and seed ran; you can explain P6-1 to P6-9
- [ ] You answered the 8 questions and I reviewed them
