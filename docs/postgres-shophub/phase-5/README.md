# Phase 5: Joins and subqueries

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 4](../phase-4/README.md). Next: [phase 6](../phase-6/README.md).

**Goal:** combine tables correctly and ask questions that use another query's result.

**Why it matters:** joins are the most asked SQL topic. Almost every real screen (orders with users, products with sellers) needs one.

**Status:** plan only. SQL files written when we start. Joins on the catalog already appeared in the phase 2 practice.

**Tables built:** `payments` (idempotency key), `shipments`, `coupons`.

## Must-know topics

- P5-1 Relationships: one-to-one, one-to-many, many-to-many (link table); choosing `ON DELETE` per table (payments must not vanish with an order)
- P5-2 **`INNER JOIN`** and **`LEFT JOIN`**; table aliases; joining 3 to 5 tables by following the foreign keys
- P5-3 **Self join** (category and parent)
- P5-4 **Anti-join:** rows with no match (`LEFT JOIN ... IS NULL` and `NOT EXISTS`)
- P5-5 Join traps: row multiplication, filter in `ON` vs `WHERE` for outer joins, `NULL` keys never match
- P5-6 `UNION` vs `UNION ALL`
- P5-7 Subqueries: scalar, `IN`, **`EXISTS` / `NOT EXISTS`**, correlated subquery; subquery vs join
- P5-8 Join algorithms in one picture: nested loop, hash join, merge join (planner decides)
- P5-9 Idempotency key (`UNIQUE`) to stop double payment

## Know it exists (skip for now)

`RIGHT JOIN` and `FULL JOIN` details, `CROSS JOIN`, `NATURAL JOIN` (avoid), `LATERAL`, `INTERSECT` / `EXCEPT`, joins on ranges.

## Steps

- **5.1** Create `payments`, `shipments`, `coupons`; seed. (P5-1, P5-9)
- **5.2** Inner and left joins across 4 to 5 tables. (P5-2)
- **5.3** Self join and anti-join. (P5-3, P5-4)
- **5.4** Subqueries and `EXISTS`. (P5-7)
- **5.5** Traps on purpose: row multiplication, `ON` vs `WHERE`. (P5-5)
- **5.6** Compare join plans with `EXPLAIN`. (P5-8)
- **5.7** Query practice: 10 real-world questions.

## Top interview questions

1. `INNER` vs `LEFT` vs `RIGHT` vs `FULL` join.
2. How do you find rows with no match?
3. Why can an outer join silently turn into an inner join, and where does the filter go?
4. What is a self join? Give an example.
5. `IN` vs `EXISTS`; why is `NOT EXISTS` safer than `NOT IN`?
6. `UNION` vs `UNION ALL`: which is faster and why?
7. Why does a join multiply rows, and how do you avoid wrong totals?
8. Subquery vs join: when each?
9. What does the planner choose between nested loop, hash join and merge join?
10. How does an idempotency key prevent a double payment?

## Done when
- [ ] New tables and seed ran; you can explain P5-1 to P5-9
- [ ] You answered the 10 questions and I reviewed them
