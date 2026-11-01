# PostgreSQL master plan for a full-stack developer (lean version)

Goal: learn the PostgreSQL concepts that **every web application needs and every backend interview asks**, by
building one realistic database, **ShopHub** (an Amazon / Flipkart style shop). Niche features are listed as
"know it exists" and skipped until you need them.

This replaces the earlier long plans ([POSTGRESQL-LEARNING-PLAN.md](../POSTGRESQL-LEARNING-PLAN.md) and
[POSTGRESQL-ECOMMERCE-ROADMAP.md](../POSTGRESQL-ECOMMERCE-ROADMAP.md)), which stay as reference material.

## How the plan was chosen

Each topic was kept only if it passes at least one test:

1. **Every app needs it:** without it you cannot build or run a web application on a database (tables, keys, CRUD, joins, aggregation, transactions, indexes).
2. **It is a classic interview topic:** asked again and again (primary vs foreign key, joins, normalization, ACID, isolation levels, indexes, N+1, SQL injection, race conditions).
3. **It prevents real production bugs:** `NULL` traps, money as `NUMERIC`, `TIMESTAMPTZ`, deadlocks, missing foreign key indexes.

Dropped to "know it exists": statistical and bit aggregates, `INSERT ... SELECT` in depth, `FETCH ... WITH TIES`,
`CREATE DOMAIN`, deferrable keys, range types, exclusion constraints, `LISTEN/NOTIFY`, event triggers, foreign data
wrappers, `pg_hba.conf` details, WAL internals, logical replication details.

## How every phase works

1. I explain the must-know topics with every statement word by word.
2. I write the phase's SQL files in `phase-N/` (schema, seed, practice).
3. You run them and change a word to see what breaks.
4. I ask the phase's interview questions, you answer, I review.
5. Query-writing practice: I give real-world questions and you write the queries.

Run any file from the repo root (replace `N`):

```bash
docker exec -i tbn-postgres-1 psql -U postgres -d shophub -v ON_ERROR_STOP=1 < docs/postgres-shophub/phase-N/01_schema.sql
```

## The phases (13)

| Phase | Theme | ShopHub tables | Status |
|---|---|---|---|
| 0 | Setup and `psql` | database `shophub` | Done |
| 1 | Tables, types, keys, constraints | `users`, `addresses` | Done (a few retries open) |
| 2 | CRUD: insert, select, update, delete, upsert | catalog: `sellers`, `brands`, `categories`, `products`, `product_variants`, `tags`, `product_tags` | In progress (practice done, interview questions open) |
| 3 | Querying essentials: filters, `NULL`, `LIKE`, `CASE`, functions, pagination | bigger seed | |
| 4 | Aggregation: `COUNT`, `SUM`, `GROUP BY`, `HAVING` | `carts`, `orders`, `order_items` | |
| 5 | Joins and subqueries | `payments`, `shipments`, `coupons` | |
| 6 | CTEs and window functions | `reviews`, `product_views` | |
| 7 | Database design: normalization and modelling | review and fix; `order_status_history` | |
| 8 | Indexes and query performance | 1M-row load | |
| 9 | Transactions and concurrency | `warehouses`, `inventory` | |
| 10 | Search, JSONB, views and triggers | search columns, `audit_log` | |
| 11 | Security, operations and scaling concepts | roles | |
| 12 | Application integration and capstone | none | |

Pace: about one phase a week (about 13 weeks), shorter for phases 0, 3 and 11.

## The 30 database interview questions this plan makes you ready for

Mapped to the phase where each is learned.

| # | Question | Phase |
|---|---|---|
| 1 | Primary key vs foreign key vs unique key | 1 |
| 2 | What are constraints? Which exist? How does `NULL` behave in `CHECK` and `UNIQUE`? | 1 |
| 3 | `DELETE` vs `TRUNCATE` vs `DROP` | 1, 2 |
| 4 | `ON DELETE CASCADE` vs `RESTRICT` vs `SET NULL` | 1, 2 |
| 5 | Which type for money, time, ids? `NUMERIC` vs float, `TIMESTAMPTZ` | 1 |
| 6 | Soft delete vs hard delete | 1, 2 |
| 7 | What is an upsert? `INSERT ... ON CONFLICT` | 2 |
| 8 | `WHERE` vs `HAVING` | 4 |
| 9 | `COUNT(*)` vs `COUNT(col)`; aggregates and `NULL` | 4 |
| 10 | Inner vs left vs right vs full join; self join | 5 |
| 11 | Find rows with no match (anti-join) | 5 |
| 12 | `IN` vs `EXISTS`; the `NOT IN` + `NULL` trap | 3, 5 |
| 13 | `UNION` vs `UNION ALL` | 5 |
| 14 | Second highest salary / top N per group | 6 |
| 15 | `ROW_NUMBER` vs `RANK` vs `DENSE_RANK` | 6 |
| 16 | CTE vs subquery; recursive CTE | 6 |
| 17 | Normalization: 1NF, 2NF, 3NF; when to denormalize | 7 |
| 18 | One-to-many and many-to-many modelling | 5, 7 |
| 19 | What is an index? How does a B-tree work? Cost of indexes | 8 |
| 20 | Composite index and the leftmost-prefix rule | 8 |
| 21 | Why is my query slow? Reading `EXPLAIN` | 8 |
| 22 | The N+1 query problem | 8, 12 |
| 23 | Offset vs keyset pagination | 3, 8 |
| 24 | ACID | 9 |
| 25 | Isolation levels and the anomalies they prevent | 9 |
| 26 | Two users buy the last item: race condition fixes | 9 |
| 27 | What is a deadlock? How to avoid it | 9 |
| 28 | View vs materialized view; trigger pros and cons | 10 |
| 29 | SQL injection and parameterised queries; connection pooling | 11, 12 |
| 30 | Backup and restore; replication and read replicas | 11 |

## Progress

- [x] Phase 0
- [x] Phase 1 SQL and first interview rounds (retries open: `CHECK` with `NULL`, `NUMERIC` vs float, automatic indexes, partial index, `EXCLUDED`, `GROUP BY`)
- [ ] Phase 2: practice questions 12 and 15 done, interview questions open
- [ ] Phases 3 to 12
