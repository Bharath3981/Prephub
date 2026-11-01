# Phase 7: Database design

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 6](../phase-6/README.md). Next: [phase 8](../phase-8/README.md).

**Goal:** review everything built so far like a database architect: normalise, fix mistakes, and add history tables.

**Why it matters:** "design the database for X" is a standard interview exercise, and a bad design costs far more than a slow query.

**Status:** plan only. Deliverables: an ER diagram of ShopHub, a list of flaws found and fixed (as a migration file), `order_status_history`.

## Must-know topics

- P7-1 **Normalization:** 1NF, 2NF, 3NF in plain words with examples; update, insert and delete anomalies
- P7-2 Normalising a bad flat "orders sheet" step by step
- P7-3 **When to denormalize** (counters, snapshots) and the cost
- P7-4 ER diagrams (crow's foot): entities, relationships, cardinality; drawing ShopHub
- P7-5 Relationships: 1:1, 1:N, **M:N via a link table**, self-reference
- P7-6 Key choices: surrogate vs natural; UUID vs `BIGINT`
- P7-7 **Store data as it was at the time:** price, address, product name on the order
- P7-8 Status workflows (enum vs lookup table vs `CHECK`), soft delete, **history and audit tables**
- P7-9 Constraints as the safety net: which rules belong in the database and which in the app
- P7-10 **Safe migrations:** add column, backfill, then enforce; never edit an applied migration

## Know it exists (skip for now)

BCNF, multi-tenancy models, polymorphic references (and why to avoid), temporal tables (`valid_from` / `valid_to`), naming-convention debates.

## Steps

- **7.1** Draw the ER diagram of the tables so far. (P7-4, P7-5)
- **7.2** Normalise the flat orders sheet. (P7-1, P7-2)
- **7.3** Review each table; list flaws and fix them in a migration. (P7-6 to P7-9)
- **7.4** Add `order_status_history`. (P7-8)
- **7.5** Practise "design the database for a library / ride-sharing app" on paper.

## Top interview questions

1. Explain 1NF, 2NF and 3NF with an example.
2. What anomalies does normalization prevent?
3. When do you denormalize, and what does it cost?
4. How do you model one-to-many and many-to-many?
5. Surrogate vs natural key; UUID vs `BIGINT`.
6. Why copy price and address into an order instead of referencing the product?
7. Enum vs lookup table for statuses.
8. How do you keep a history of changes?
9. How do you add a `NOT NULL` column to a huge live table safely?
10. Design the tables for a simple library system.

## Done when
- [ ] ER diagram drawn; flaws listed and fixed
- [ ] You can explain P7-1 to P7-10
- [ ] You answered the 10 questions and I reviewed them
