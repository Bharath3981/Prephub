# Phase 7: Database design

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 6](../phase-6/README.md). Next: [phase 8](../phase-8/README.md).

**Goal:** review everything built so far like a designer: normalise, fix mistakes, and add the history tables.

**Prerequisite:** phase 6 done.

**Status:** plan only. Deliverables: an ER diagram of ShopHub so far, a list of design flaws found and fixed (as a migration file), `order_status_history` and `refunds`.

## The complete topic list for phase 7

### A. Normalization
- P7-1 Functional dependencies; update, insert and delete anomalies
- P7-2 1NF (atomic values, no repeating groups), 2NF (no partial dependency), 3NF (no transitive dependency), BCNF
- P7-3 Normalising a bad flat "orders sheet" step by step
- P7-4 When and how to denormalize (read speed, counters, snapshots)

### B. Modelling
- P7-5 ER diagrams, crow's foot notation; entities, attributes, relationships, cardinality
- P7-6 Surrogate versus natural keys; UUID versus `BIGINT`; sortable ids
- P7-7 Money and currency; time zones; storing data as it was at the time (price, address, name)
- P7-8 Status workflows: `ENUM` versus lookup table versus text with `CHECK`
- P7-9 Soft delete, archiving, retention
- P7-10 History and temporal tables (`valid_from`, `valid_to`), status history, price history
- P7-11 Polymorphic references (and why to avoid them), optional relationships, nullable foreign keys
- P7-12 Multi-tenancy models (shared tables with `seller_id`, schema per tenant, database per tenant)
- P7-13 Audit columns and who-changed-what

### C. Practical rules
- P7-14 Naming conventions (`snake_case`, singular or plural, key and index names)
- P7-15 Constraints as the safety net; where to put business rules (database versus application)
- P7-16 Safe migrations: add column, backfill, enforce; `NOT VALID` + `VALIDATE`; renames with compatibility
- P7-17 Design review checklist

## Step by step

- **7.1** Draw the ER diagram of the 20 or so tables so far (boxes, keys, lines).
- **7.2** Normalise the flat orders sheet through 1NF to 3NF.
- **7.3** Review each table with the checklist; list flaws.
- **7.4** Write the fixes as a migration file; apply them safely.
- **7.5** Add `order_status_history` and `refunds`.
- **7.6** Decide and document every denormalization.

## Interview questions

1. What are 1NF, 2NF, 3NF in plain words, with an example each?
2. What anomalies does normalization prevent?
3. When do you denormalize, and what is the cost?
4. Surrogate versus natural key: trade-offs? UUID versus `BIGINT`?
5. Why copy price and address into an order instead of referencing?
6. `ENUM` versus lookup table versus `CHECK`: when each?
7. How do you model history of a changing value?
8. Why avoid polymorphic references?
9. How do you add a `NOT NULL` column to a huge live table safely?
10. What business rules belong in the database and which in the app?

## Done when
- [ ] ER diagram drawn; flaws listed and fixed
- [ ] You ticked P7-1 to P7-17
- [ ] You answered the 10 questions and I reviewed them
