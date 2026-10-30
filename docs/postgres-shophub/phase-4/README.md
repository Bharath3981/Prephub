# Phase 4: Aggregation

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 3](../phase-3/README.md). Next: [phase 5](../phase-5/README.md).

**Goal:** summarise data with every aggregate function, `GROUP BY` and its variants, and build the order tables to summarise.

**Prerequisite:** phase 3 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `carts`, `cart_items`, `orders` (enum status), `order_items` (composite PK `(order_id, line_no)`, generated `line_total`, price stored at purchase time). Seed about 50,000 orders.

## The complete topic list for phase 4

### A. Aggregate functions
- P4-1 Counting: `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)`
- P4-2 Totals: `SUM`, `AVG`, `MIN`, `MAX`
- P4-3 Collecting: `STRING_AGG`, `ARRAY_AGG`
- P4-4 JSON: `JSON_AGG`, `JSONB_AGG`, `JSON_OBJECT_AGG`, `JSONB_OBJECT_AGG`
- P4-5 Boolean: `BOOL_AND`, `BOOL_OR`, `EVERY`
- P4-6 Bit: `BIT_AND`, `BIT_OR`, `BIT_XOR`
- P4-7 Statistics: `STDDEV`, `STDDEV_POP`, `STDDEV_SAMP`, `VARIANCE`, `VAR_POP`, `VAR_SAMP`
- P4-8 Correlation and regression: `CORR`, `COVAR_POP`, `COVAR_SAMP`, `REGR_SLOPE`, `REGR_INTERCEPT`, `REGR_R2`, `REGR_COUNT`, `REGR_AVGX`, `REGR_AVGY`
- P4-9 Ordered-set: `MODE() WITHIN GROUP`, `PERCENTILE_CONT`, `PERCENTILE_DISC`
- P4-10 Hypothetical-set: `RANK(x) / DENSE_RANK(x) / PERCENT_RANK(x) / CUME_DIST(x) WITHIN GROUP (ORDER BY ...)`
- P4-11 Range aggregates: `RANGE_AGG`, `RANGE_INTERSECT_AGG`

### B. Aggregate behaviour
- P4-12 How `NULL`s are treated by each aggregate; `SUM` of no rows is `NULL` (use `COALESCE`)
- P4-13 `DISTINCT` inside an aggregate, `ORDER BY` inside an aggregate (`STRING_AGG(x, ',' ORDER BY x)`)
- P4-14 `FILTER (WHERE ...)` for conditional counts and sums
- P4-15 Aggregate without `GROUP BY` (whole table is one group)

### C. Grouping
- P4-16 `GROUP BY` columns, expressions, and positions; the "every selected column must be grouped" rule
- P4-17 `HAVING` versus `WHERE`
- P4-18 `GROUPING SETS`, `ROLLUP`, `CUBE`, the `GROUPING()` function
- P4-19 Grouping by date parts (`date_trunc('month', ...)`)
- P4-20 Aggregates over joins: row multiplication traps, aggregate before you join

### D. Order tables design
- P4-21 Cart versus order; why an order copies price, name and address at purchase time
- P4-22 Money: `NUMERIC(12,2)`, line total, order total, discount, tax rounding
- P4-23 Order status as `ENUM`; composite primary key `(order_id, line_no)`
- P4-24 `ON DELETE` choices for orders (`RESTRICT`) versus carts (`CASCADE`)

## Step by step

- **4.1** Design and create the cart and order tables. (P4-21 to P4-24)
- **4.2** Seed 50,000 orders with `generate_series` and random picks.
- **4.3** Counting and totals: orders per user, revenue, average order value. (P4-1, P4-2, P4-12, P4-15)
- **4.4** `GROUP BY` and `HAVING`: revenue by month, users with more than 5 orders. (P4-16, P4-17, P4-19)
- **4.5** `STRING_AGG`, `ARRAY_AGG`, JSON aggregates: product lists, API-shaped orders. (P4-3, P4-4, P4-13)
- **4.6** Boolean and bit aggregates. (P4-5, P4-6)
- **4.7** Statistics, correlation, percentiles, mode. (P4-7 to P4-10)
- **4.8** `FILTER`, `GROUPING SETS`, `ROLLUP`, `CUBE`. (P4-14, P4-18)
- **4.9** Aggregates over joins and fixing double counting. (P4-20)

## Interview questions

1. `COUNT(*)` versus `COUNT(col)` versus `COUNT(DISTINCT col)`?
2. `WHERE` versus `HAVING`: when does each run?
3. Why must selected columns be grouped or aggregated?
4. What does `SUM` return for zero rows, and how do you get 0?
5. What does `FILTER (WHERE ...)` do, and how does it replace `CASE`?
6. `PERCENTILE_CONT` versus `PERCENTILE_DISC` versus `AVG`: which gives the median?
7. What do `ROLLUP`, `CUBE` and `GROUPING SETS` produce?
8. Why do aggregates over joined tables sometimes double count, and how do you fix it?
9. How do you build a JSON array of items per order in SQL?
10. Why does an order store the price at purchase time instead of referencing the product price?
11. Why `NUMERIC` for totals, and where does rounding happen?
12. `STRING_AGG` with `ORDER BY` inside: why does it matter?

## Done when
- [ ] Order tables and seed ran
- [ ] Every function in P4-1 to P4-11 used with a ShopHub question
- [ ] You ticked P4-1 to P4-24
- [ ] You answered the 12 questions and I reviewed them
