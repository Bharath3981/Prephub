# Phase 14: Application and capstone

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 13](../phase-13/README.md).

**Goal:** use ShopHub from a Node API, run the full shopping flow end to end, and finish with a mock interview over all phases.

**Prerequisite:** phase 13 done.

**Status:** plan only. Deliverables: a small Node + Prisma (or `pg`) API in its own folder, a capstone SQL script, and a final review document.

## The complete topic list for phase 14

### A. Talking to Postgres from Node
- P14-1 `pg` driver: `Pool`, one pool per process, `pool.query`, `client` checkout and release
- P14-2 Parameterised queries (`$1, $2`), prepared statements; never concatenating SQL
- P14-3 Transactions in code: `BEGIN/COMMIT/ROLLBACK` with a checked-out client; `prisma.$transaction` (batch and interactive)
- P14-4 Retrying on `40001` and `40P01`; timeouts
- P14-5 Mapping error codes to HTTP: `23505` to 409, `23503` to 409/422, `23502` and `23514` to 422/400, `40001` retry

### B. ORM topics (Prisma)
- P14-6 Schema from an existing database (`prisma db pull`), relations, `include` versus `select`
- P14-7 N+1 and how `include`, `IN` batching and DataLoader fix it
- P14-8 Raw queries: `$queryRaw` safely; when to leave the ORM (reports, search, window functions)
- P14-9 Migrations (`migrate dev --name`, `migrate deploy`), seeding, backward-compatible changes
- P14-10 Connection pool settings and serverless caveats

### C. API patterns
- P14-11 Pagination endpoints (offset and keyset), filters, sorting whitelist
- P14-12 Search endpoint (full-text + filters), autocomplete endpoint
- P14-13 Idempotent POSTs (idempotency key header), optimistic locking with `version`
- P14-14 Testing against a real database (transaction per test, seed fixtures)

### D. Capstone flows (SQL first, then API)
- P14-15 Register and login (hash check), manage addresses
- P14-16 Browse and search products with filters; product page with reviews
- P14-17 Cart: add, change quantity, merge duplicates
- P14-18 Checkout: coupon validation, stock reservation, order, payment (idempotent), status history
- P14-19 Shipping and delivery: split shipments, status updates
- P14-20 Returns and refunds
- P14-21 Reports: revenue by month and category (`ROLLUP`), top customers, best sellers, stock alerts

### E. Final review
- P14-22 ER diagram of all 28 tables; list of every index with its purpose
- P14-23 Performance review: top queries with `EXPLAIN`
- P14-24 Mock interview covering every phase

## Step by step

- **14.1** Set up the API project and pool; first parameterised query. (P14-1, P14-2)
- **14.2** Transactions and retry helpers; error mapper. (P14-3 to P14-5)
- **14.3** Prisma introspection and the N+1 demo. (P14-6 to P14-8)
- **14.4** Endpoints: products (pagination, filters), search. (P14-11, P14-12)
- **14.5** Cart and checkout endpoints with stock reservation and payment. (P14-13, P14-17, P14-18)
- **14.6** Shipping, returns, refunds, reports. (P14-19 to P14-21)
- **14.7** Tests against a real database. (P14-14)
- **14.8** Final review documents and the mock interview. (P14-22 to P14-24)

## Interview questions

1. Why one connection pool per process?
2. How do parameterised queries stop SQL injection?
3. How do you run a transaction safely from Node, including errors?
4. How do you map `23505` and `40001` to HTTP responses?
5. What is N+1, and what are three fixes?
6. When do you drop from Prisma to raw SQL?
7. How do you make a payment endpoint idempotent?
8. How do you test code that talks to a database?
9. Walk through the checkout transaction and what can fail at each step.
10. Which indexes does the product listing endpoint need and why?

## Done when
- [ ] Capstone flows run end to end
- [ ] You ticked P14-1 to P14-24
- [ ] Final review documents written; mock interview done
