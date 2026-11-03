# Phase 4: Aggregation and grouping

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 3](../phase-3/README.md). Next: [phase 5](../phase-5/README.md).

**Goal:** summarise data (counts, totals, averages) and build the order tables to summarise.

**Why it matters:** dashboards, reports and "orders per user" screens all use `GROUP BY`. `WHERE` vs `HAVING` and `COUNT(*)` vs `COUNT(col)` are among the most asked questions.

**Status:** SQL files written (`01_schema.sql`, `02_seed.sql`, `03_practice.sql`). Waiting for you to run them.

**Tables built:** `carts`, `cart_items`, `orders` (status enum), `order_items` (composite PK, price stored at purchase time).

## Must-know topics

- P4-1 Core aggregates: `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`
- P4-2 `STRING_AGG`, `ARRAY_AGG`, `JSON_AGG` / `JSONB_AGG` (shape data for an API)
- P4-3 `GROUP BY` (columns and expressions such as `date_trunc('month', ...)`); the rule that selected columns must be grouped or aggregated
- P4-4 **`WHERE` vs `HAVING`** (rows before grouping, groups after)
- P4-5 **`NULL` in aggregates:** ignored by `COUNT(col)`, `SUM`, `AVG`; `SUM` of no rows is `NULL`, so use `COALESCE`
- P4-6 `FILTER (WHERE ...)` for conditional counts and sums
- P4-7 **Double counting** when aggregating across joins, and how to fix it (aggregate first, or `COUNT(DISTINCT ...)`)
- P4-8 Order design: cart vs order, **copy price and address into the order**, money as `NUMERIC(12,2)`, status as enum, composite key `(order_id, line_no)`
- P4-9 `PERCENTILE_CONT(0.5)` for a median (one-line recognition)

## Know it exists (skip for now)

`BIT_*`, `BOOL_AND` / `BOOL_OR`, `STDDEV` / `VARIANCE`, `CORR` / `REGR_*`, `MODE`, hypothetical-set aggregates, `RANGE_AGG`, `GROUPING SETS` / `ROLLUP` / `CUBE`.

## Steps

- **4.1** Design and create the cart and order tables. (P4-8)
- **4.2** Seed about 50,000 orders with `generate_series`.
- **4.3** Counts and totals. (P4-1, P4-5)
- **4.4** `GROUP BY`, `HAVING`, monthly revenue. (P4-3, P4-4)
- **4.5** `STRING_AGG`, `JSON_AGG`, `FILTER`. (P4-2, P4-6)
- **4.6** The double-counting trap. (P4-7)
- **4.7** Query practice: 10 real-world questions.

## Top interview questions

1. `COUNT(*)` vs `COUNT(col)` vs `COUNT(DISTINCT col)`.
2. `WHERE` vs `HAVING`.
3. Why must a selected column be grouped or aggregated?
4. What does `SUM` return for zero rows, and how do you get 0?
5. How do you count only some rows inside one query (`FILTER` or `CASE`)?
6. Why do aggregates over joined tables sometimes double count?
7. Why does an order store the price at purchase time?
8. Why `NUMERIC` for totals?

## Done when
- [ ] Order tables and seed ran; you can explain P4-1 to P4-9
- [ ] You answered the 8 questions and I reviewed them
