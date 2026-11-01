# Phase 12: Application integration and capstone

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 11](../phase-11/README.md).

**Goal:** use ShopHub from a Node API, run the full shopping flow end to end, and finish with a mock interview.

**Why it matters:** this is where database knowledge turns into working features: pooling, transactions in code, error mapping, N+1 and migrations are what a full-stack developer deals with daily.

**Status:** plan only. Deliverables: a small Node API (own folder), a capstone SQL script, a final review document.

## Must-know topics

- P12-1 `pg` driver or Prisma: **one connection pool per process**, parameterised queries
- P12-2 **Transactions in code:** begin, commit, rollback with a checked-out client; `prisma.$transaction`
- P12-3 **Retry** on serialization failure (`40001`) and deadlock (`40P01`)
- P12-4 **Map database errors to HTTP:** `23505` to 409, `23503` to 409/422, `23502` and `23514` to 400/422
- P12-5 **N+1 in an ORM** and its fixes (`include`, `IN` batching, a join)
- P12-6 Pagination and search endpoints (offset and keyset; filters; sort whitelist)
- P12-7 **Migrations:** create, apply, never edit an applied one; seed data; backward-compatible changes
- P12-8 **Idempotent POST** (idempotency key) and optimistic locking (`version`)
- P12-9 Raw SQL vs ORM: when to leave the ORM (reports, search, window functions)
- P12-10 Testing against a real database (transaction per test, fixtures)
- P12-11 **Capstone flows:** register, search, cart, checkout (coupon, stock reservation, payment, status history), shipping, review, refund, reports

## Know it exists (skip for now)

Serverless pool caveats, read/write splitting in code, query builders vs ORMs debates, schema-per-tenant.

## Steps

- **12.1** Set up the API project, pool, first parameterised query. (P12-1)
- **12.2** Transaction helper with retry; error mapper. (P12-2 to P12-4)
- **12.3** Prisma introspection and the N+1 demo. (P12-5)
- **12.4** Product listing and search endpoints. (P12-6)
- **12.5** Cart and checkout endpoints. (P12-8, P12-11)
- **12.6** Shipping, review, refund, reports. (P12-11)
- **12.7** Tests and migrations. (P12-7, P12-10)
- **12.8** Final review and mock interview over all phases.

## Top interview questions

1. Why one connection pool per process?
2. How do parameterised queries stop SQL injection?
3. How do you run a transaction safely from Node, including errors?
4. How do you map `23505` and `40001` to HTTP responses?
5. What is N+1 and what are three fixes?
6. When do you drop from an ORM to raw SQL?
7. How do you make a payment endpoint idempotent?
8. How do you test code that talks to a database?
9. Walk through the checkout transaction and what can fail at each step.

## Done when
- [ ] Capstone flows run end to end
- [ ] You can explain P12-1 to P12-11
- [ ] Final review done; mock interview done
