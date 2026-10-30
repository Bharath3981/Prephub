# Phase 5: Relationships and joins

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 4](../phase-4/README.md). Next: [phase 6](../phase-6/README.md).

**Goal:** combine tables with every kind of join and set operation, and add the tables that relate orders to money and delivery.

**Prerequisite:** phase 4 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `payments` (unique idempotency key), `shipments` (an order can have several), `coupons`, `coupon_redemptions`, `wishlists` and `wishlist_items`.

## The complete topic list for phase 5

### A. Relationship design
- P5-1 One-to-one, one-to-many, many-to-many; optional versus mandatory sides
- P5-2 Link tables and composite keys; self-referencing relationships
- P5-3 Choosing `ON DELETE` and `ON UPDATE` per table (`payments` must never vanish with an order)
- P5-4 Idempotency key (`UNIQUE`) to stop double payment

### B. Joins
- P5-5 `INNER JOIN` with `ON`; table aliases; `USING`
- P5-6 `LEFT`, `RIGHT`, `FULL OUTER JOIN`
- P5-7 `CROSS JOIN` (all combinations)
- P5-8 Self join (employee-manager style, categories with parent)
- P5-9 Anti-join (`LEFT JOIN ... WHERE right.id IS NULL`, `NOT EXISTS`) and semi-join (`EXISTS`)
- P5-10 `LATERAL` join (a subquery that uses the left row)
- P5-11 Joining three to six tables (orders, items, variants, products, sellers, users)
- P5-12 Non-equality joins and joins on expressions or ranges
- P5-13 `NATURAL JOIN` and why to avoid it

### C. Join behaviour and traps
- P5-14 Row multiplication in one-to-many and many-to-many
- P5-15 Filter in `ON` versus `WHERE` for outer joins
- P5-16 `NULL` keys never match
- P5-17 Join order does not change an inner join's result; row order is never guaranteed

### D. Set operations
- P5-18 `UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT` (and the `ALL` forms)
- P5-19 Matching column counts and types; ordering a combined result

## Step by step

- **5.1** Create `payments`, `shipments`, `coupons`, `coupon_redemptions`, `wishlists`. (P5-1 to P5-4)
- **5.2** Seed payments (including failed attempts), split shipments, coupons.
- **5.3** Inner join chains across 4 to 6 tables. (P5-5, P5-11)
- **5.4** Outer joins and anti-joins: users with no orders, products never sold. (P5-6, P5-9, P5-15)
- **5.5** Self join and cross join. (P5-7, P5-8)
- **5.6** `LATERAL`: latest order per user, top 3 products per category. (P5-10)
- **5.7** Many-to-many and double-counting. (P5-14)
- **5.8** Set operations. (P5-18, P5-19)
- **5.9** Run the same join in different table orders and compare plans with `EXPLAIN`. (P5-17)

## Interview questions

1. `INNER` versus `LEFT` versus `RIGHT` versus `FULL` join?
2. How do you find rows with no match?
3. Why can an outer join silently turn into an inner join, and where should the filter go?
4. What is a `CROSS JOIN` used for?
5. What is `LATERAL`, and when do you need it?
6. `UNION` versus `UNION ALL`: which is faster, and why?
7. `INTERSECT` and `EXCEPT`: write "bought A but not B".
8. Why does a join multiply rows, and how do you avoid wrong totals?
9. What does the idempotency key on `payments` protect against?
10. Does the order of tables in `FROM` change an inner join's rows? The row order?
11. Why do `NULL` join keys not match?

## Done when
- [ ] New tables and seed ran
- [ ] You ticked P5-1 to P5-19
- [ ] You answered the 11 questions and I reviewed them
