# PostgreSQL master plan: from zero to a full ShopHub (Amazon / Flipkart style) database

This is the plan to follow. It merges and replaces [POSTGRESQL-LEARNING-PLAN.md](../POSTGRESQL-LEARNING-PLAN.md) (topic
detail with small tables) and [POSTGRESQL-ECOMMERCE-ROADMAP.md](../POSTGRESQL-ECOMMERCE-ROADMAP.md) (the dataset and the
long topic checklist). Keep those two as reference material; this file decides the **order**.

Goal: learn every part of PostgreSQL by building one realistic shop database, **ShopHub**, phase by phase.
When the last phase is done you have a complete marketplace database (28 tables, 1M+ rows), a Node API on top
of it, and you can answer interview questions on every topic below.

## How every phase works (the same loop each time)

1. **Learn:** I explain the phase's topics, with every statement and function word by word.
2. **Build:** I write the phase's files in `phase-N/` (in this folder):
   `01_schema.sql` (tables), `02_seed.sql` (data), `03_practice.sql` (queries to run one at a time).
   `N` is the phase number. Phases with no new tables still get a seed top-up and practice file.
3. **Practise:** you type and run the queries, change one word, and read the errors.
4. **Concepts list:** I list what the phase covered.
5. **Interview questions:** I ask 8 to 12 questions, you answer, I review your answers and give a model answer.
6. A phase is **done** when you can answer its questions without looking.

Run any phase's files like this (replace `N`):

```bash
docker exec -i tbn-postgres-1 psql -U postgres -d shophub -v ON_ERROR_STOP=1 < docs/postgres-shophub/phase-N/01_schema.sql
```

## The phases at a glance

| Phase | Theme | ShopHub tables built | Status |
|---|---|---|---|
| 0 | Setup and `psql` | none (database `shophub`) | |
| 1 | Foundations: types, DDL, constraints, keys | `users`, `addresses` | Built, waiting for interview answers |
| 2 | CRUD: INSERT, SELECT basics, UPDATE, DELETE, UPSERT, MERGE, COPY | `sellers`, `brands`, `categories`, `products`, `product_variants`, `tags`, `product_tags` | |
| 3 | Querying in depth: filters, patterns, NULL, sorting, paging, functions | none new; bigger seed | |
| 4 | Aggregation: every aggregate function, `GROUP BY`, `HAVING`, `ROLLUP` | `carts`, `cart_items`, `orders`, `order_items` | |
| 5 | Relationships and joins: every join, set operations | `payments`, `shipments`, `coupons`, `coupon_redemptions`, `wishlists` | |
| 6 | Subqueries, CTEs, recursion, window functions | `reviews`, `review_votes`, `product_views` | |
| 7 | Database design: normalization, ER, modelling decisions | review and fix ShopHub; `order_status_history`, `refunds` | |
| 8 | Indexes and performance | none new; 1M-row load | |
| 9 | Search and rich data types: LIKE, regex, trigram, full-text, JSONB, arrays, ranges | `search_queries`; search columns on `products` | |
| 10 | Transactions and concurrency | `warehouses`, `inventory`, `inventory_movements` | |
| 11 | Programmability: views, functions, procedures, triggers, `LISTEN/NOTIFY` | `audit_log`, `outbox_events`, `co_purchases` view | |
| 12 | Scale: partitioning, materialized views, bulk loading | partitioned `product_views`, `inventory_movements` | |
| 13 | Security and administration | roles, RLS policies | |
| 14 | Application and capstone: Node/Prisma API on ShopHub | none new | |

Pace: about 1 week per phase (phases 0, 3 and 7 are shorter). Roughly 12 to 14 weeks in total.

---

## Phase 0: Setup and `psql`

- Topics: server, database, schema, table, row, column; `psql` meta-commands (`\l \c \dn \dt \d \df \dv \di \x \timing \i \copy \q`); DBeaver connection; running a `.sql` file into a container; reading error messages.
- Build: `createdb shophub`; connect with `psql` and DBeaver.
- Interview: database versus schema; why `\dt` needs no semicolon; `docker exec -i` versus `-it`.

## Phase 1: Foundations (types, DDL, constraints, keys)  *phase-1, built*

- Statements: `CREATE / ALTER / DROP / TRUNCATE SCHEMA, DATABASE, TABLE`, `COMMENT ON`.
- Data types: `SMALLINT INTEGER BIGINT NUMERIC REAL DOUBLE PRECISION`, `TEXT VARCHAR CHAR CITEXT`, `BOOLEAN`, `DATE TIME TIMESTAMP TIMESTAMPTZ INTERVAL`, `UUID`, plus a first look at `JSONB`, arrays, `ENUM`.
- Constraints: `PRIMARY KEY`, `FOREIGN KEY` and its actions (`CASCADE RESTRICT SET NULL SET DEFAULT NO ACTION`), `UNIQUE`, `CHECK`, `NOT NULL`, `DEFAULT`, identity columns, sequences, generated columns.
- Keys: surrogate versus natural, UUID versus `BIGINT`, composite keys (introduced here, used from phase 2).
- Build: `users`, `addresses`; partial unique index (one default address).
- Interview: the 12 questions already sent for phase 1.

## Phase 2: CRUD (create, read, update, delete)  *phase-2*

- `INSERT`: single, multi-row, `INSERT ... SELECT`, `DEFAULT VALUES`, `RETURNING`, `ON CONFLICT DO NOTHING / DO UPDATE` (upsert).
- `SELECT` basics: column list, `*` and why to avoid it, aliases, expressions, `DISTINCT`, `DISTINCT ON`, `ORDER BY`, `LIMIT`, `OFFSET`, `FETCH FIRST`.
- `UPDATE`: single row, many rows, `UPDATE ... FROM`, `RETURNING`, updating with expressions.
- `DELETE`: `DELETE ... USING`, `RETURNING`, `TRUNCATE`, deleting duplicates.
- `MERGE` (Postgres 15): sync a supplier price feed.
- `COPY` and `\copy`: import and export CSV.
- Composite keys in practice: `product_tags (product_id, tag_id)`, unique `(product_id, color, size)`.
- Self-referencing key: `categories.parent_id`.
- Build: `sellers`, `brands`, `categories`, `products`, `product_variants`, `tags`, `product_tags`; seed about 30 products.

## Phase 3: Querying in depth  *phase-3 (seed top-up: about 5,000 products, 2,000 users)*

- `WHERE` with every operator: `= <> < > <= >=`, `AND OR NOT`, `IN`, `NOT IN` (the `NULL` trap), `BETWEEN`, `IS [NOT] NULL`, `IS DISTINCT FROM`, `ANY`, `ALL`.
- Patterns: `LIKE`, `ILIKE`, `NOT LIKE`, escaping `%` and `_`, `SIMILAR TO`, regex `~ ~* !~ !~*`.
- `NULL` logic (three-valued), `COALESCE`, `NULLIF`, `GREATEST`, `LEAST`.
- `CASE` (searched and simple), `CAST` and `::`.
- Functions, all with examples:
  - Text: `LENGTH UPPER LOWER INITCAP TRIM LTRIM RTRIM BTRIM LPAD RPAD SUBSTRING LEFT RIGHT POSITION STRPOS REPLACE TRANSLATE SPLIT_PART REGEXP_REPLACE REGEXP_MATCHES CONCAT CONCAT_WS FORMAT REPEAT REVERSE MD5 STRING_TO_ARRAY`.
  - Numeric: `ROUND TRUNC CEIL FLOOR ABS MOD POWER SQRT SIGN RANDOM SETSEED`.
  - Date and time: `NOW() CURRENT_DATE CURRENT_TIMESTAMP DATE_TRUNC EXTRACT DATE_PART AGE TO_CHAR TO_DATE TO_TIMESTAMP MAKE_DATE`, `AT TIME ZONE`, `INTERVAL` arithmetic.
  - Sets: `generate_series`, `unnest`, `VALUES`.
- Pagination: offset versus keyset; stable ordering.
- Build: a larger seed using `generate_series` and `random()`.

## Phase 4: Aggregation  *phase-4*

All aggregate functions, each practised on ShopHub:

| Group | Functions | ShopHub question |
|---|---|---|
| Counting | `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)` | Orders per user, distinct buyers per product |
| Totals | `SUM`, `AVG`, `MIN`, `MAX` | Revenue, average order value, cheapest and dearest variant |
| Text and lists | `STRING_AGG`, `ARRAY_AGG` | Tags of a product as one string |
| JSON | `JSON_AGG`, `JSONB_AGG`, `JSON_OBJECT_AGG`, `JSONB_OBJECT_AGG` | An API-shaped order with its items |
| Boolean | `BOOL_AND`, `BOOL_OR`, `EVERY` | Orders where every item is in stock |
| Bit | `BIT_AND`, `BIT_OR`, `BIT_XOR` | Permission flags |
| Statistics | `STDDEV`, `STDDEV_POP`, `STDDEV_SAMP`, `VARIANCE`, `VAR_POP`, `VAR_SAMP` | Price spread per category |
| Correlation and regression | `CORR`, `COVAR_POP`, `COVAR_SAMP`, `REGR_SLOPE`, `REGR_INTERCEPT`, `REGR_R2`, `REGR_COUNT` | Price versus rating |
| Ordered-set | `MODE`, `PERCENTILE_CONT`, `PERCENTILE_DISC` | Median order value, most common quantity |
| Hypothetical-set | `RANK(x) WITHIN GROUP`, `DENSE_RANK`, `PERCENT_RANK`, `CUME_DIST` | Where would a 500 rupee order rank |
| Ranges | `RANGE_AGG`, `RANGE_INTERSECT_AGG` | Merge coupon validity periods |

Clauses: `GROUP BY`, `HAVING`, `FILTER (WHERE ...)`, aggregates with `DISTINCT` and with `ORDER BY` inside, `GROUPING SETS`, `ROLLUP`, `CUBE`, `GROUPING()`.
Build: `carts`, `cart_items`, `orders`, `order_items` (composite PK `(order_id, line_no)`, generated `line_total`, `NUMERIC(12,2)` money, prices stored at purchase time); seed about 50,000 orders.

## Phase 5: Relationships and joins  *phase-5*

- Foreign key design: 1:1, 1:N, M:N (link tables), self-reference, optional versus mandatory, `ON DELETE` choices per table.
- Joins: `INNER`, `LEFT`, `RIGHT`, `FULL`, `CROSS`, self join, `USING`, `NATURAL` (and why to avoid it), anti-join (`LEFT JOIN ... IS NULL`), semi-join (`EXISTS`), `LATERAL`, joining on ranges and expressions, joining 4 to 6 tables.
- Set operations: `UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`.
- Join pitfalls: row multiplication, filters in `ON` versus `WHERE`, `NULL` keys.
- Build: `payments` (idempotency key), `shipments`, `coupons`, `coupon_redemptions`, `wishlists`.

## Phase 6: Subqueries, CTEs, window functions  *phase-6*

- Subqueries: scalar, `IN`, `NOT IN`, `EXISTS`, `ANY`/`ALL`, correlated, in `FROM`, in `SELECT`.
- CTEs: `WITH`, multiple CTEs, `MATERIALIZED` / `NOT MATERIALIZED`, **recursive** (category tree and breadcrumbs), data-modifying CTEs (`WITH ins AS (INSERT ... RETURNING)`).
- Window functions, all of them:
  - Ranking: `ROW_NUMBER RANK DENSE_RANK PERCENT_RANK CUME_DIST NTILE`.
  - Value: `LAG LEAD FIRST_VALUE LAST_VALUE NTH_VALUE`.
  - Any aggregate with `OVER`: running totals, moving averages.
  - `PARTITION BY`, `ORDER BY`, frames (`ROWS`, `RANGE`, `GROUPS BETWEEN ... AND ...`), the `WINDOW` clause.
- Patterns: top N per group, month-over-month growth, "customers also bought" with a self-join, deduplication.
- Build: `reviews` (`UNIQUE (user_id, product_id)`, rating `CHECK`), `review_votes`, `product_views`.

## Phase 7: Database design  *phase-7 (review and fixes)*

- Normalization: 1NF, 2NF, 3NF, BCNF with a bad flat orders sheet to fix.
- ER diagrams with crow's foot notation; drawing ShopHub's diagram.
- Modelling decisions: surrogate versus natural keys, UUID versus `BIGINT`, money and currency, time zones, storing price and address **at order time**, soft delete, status workflows (enum versus lookup table), polymorphic references (and why to avoid), denormalized counters, history and temporal tables, multi-tenancy.
- Naming conventions; migrations that are safe to deploy; `NOT VALID` then `VALIDATE`.
- Build: `order_status_history`, `refunds`; fix any design flaw found in earlier phases.

## Phase 8: Indexes and performance  *phase-8 (load 1M orders, 5M product views)*

- How a B-tree works; selectivity; leftmost-prefix rule.
- Index types: B-tree, hash, GIN, GiST, BRIN, SP-GiST.
- Index kinds: composite, partial, expression, covering (`INCLUDE`), unique, `CONCURRENTLY`, `REINDEX`, finding unused and duplicate indexes.
- `EXPLAIN`, `EXPLAIN (ANALYZE, BUFFERS)`: scan types (seq, index, index-only, bitmap), join algorithms (nested loop, hash, merge), estimated versus actual rows.
- Statistics: `ANALYZE`, `pg_stats`, `CREATE STATISTICS`.
- Slow-query tools: `pg_stat_statements`, `log_min_duration_statement`, `auto_explain`.
- Query tuning: avoid functions on indexed columns, `EXISTS` versus `IN`, keyset pagination, batching instead of N+1.
- Build: realistic indexes for ShopHub; before-and-after timings on 1M rows.

## Phase 9: Search and rich data types  *phase-9*

- `JSONB`: operators (`-> ->> #> #>> @> ? ?| ?&`), `jsonb_set`, `jsonb_each`, `jsonb_array_elements`, `jsonb_path_query`, GIN (`jsonb_ops`, `jsonb_path_ops`).
- Arrays: `ARRAY[]`, `ANY`, `@> <@ &&`, `unnest`, `array_agg`, GIN on arrays.
- Enums and domains; composite types; range types (`int4range`, `tstzrange`), `EXCLUDE USING gist`.
- Text search: `LIKE` performance, `pg_trgm` (`%`, `similarity`, GIN/GiST trigram), full-text search (`tsvector`, `tsquery`, `websearch_to_tsquery`, `ts_rank`, `ts_headline`, generated `search_vector`, GIN), weighted fields, autocomplete, "did you mean".
- Build: `search_queries` log; search columns and indexes on `products`; a ranked search query with filters.

## Phase 10: Transactions and concurrency  *phase-10*

- `BEGIN COMMIT ROLLBACK SAVEPOINT`, ACID, MVCC, snapshots.
- Isolation levels (read committed, repeatable read, serializable) and the anomalies each prevents.
- Locks: row locks, table locks, `SELECT ... FOR UPDATE / SHARE / NO KEY UPDATE / NOWAIT / SKIP LOCKED`, advisory locks, `pg_locks`, `pg_stat_activity`.
- Race conditions: lost update, last-item purchase, double payment; fixes: atomic update, row lock, optimistic locking (`version`), unique constraint, idempotency key, serializable plus retry.
- Deadlocks: cause, lock ordering, detection, error `40P01`; serialization failures `40001` and retry loops.
- Build: `warehouses`, `inventory` (composite PK `(variant_id, warehouse_id)`, `CHECK (qty >= 0)`), `inventory_movements`; the place-order transaction (reserve stock, create order, create payment); two `psql` windows to reproduce each race.

## Phase 11: Programmability  *phase-11*

- Views, updatable views, `WITH CHECK OPTION`, security-barrier views.
- Functions: SQL and PL/pgSQL, parameters and `RETURNS TABLE / SETOF`, volatility, `SECURITY DEFINER`, control flow, `EXCEPTION`, `RAISE`.
- Procedures and `CALL`; cursors; dynamic SQL (`EXECUTE`, `format()`, `%I`, `%L`).
- **Triggers**: `BEFORE / AFTER / INSTEAD OF`, row versus statement level, `NEW`, `OLD`, `TG_OP`, `WHEN`, `UPDATE OF`, transition tables, event triggers, pitfalls (recursion, ordering, performance).
- `LISTEN / NOTIFY` and the outbox pattern with `SKIP LOCKED`.
- Extensions: `pgcrypto`, `pg_trgm`, `btree_gist`, `citext`, `uuid-ossp`, `postgres_fdw`.
- Build: `updated_at` trigger, order status history trigger, rating counter trigger, `audit_log` trigger with `JSONB` diff, `outbox_events`, `co_purchases` view.

## Phase 12: Scale  *phase-12*

- Partitioning: range (by month), list, hash; partition pruning; attach and detach; indexes on partitions.
- Materialized views and `REFRESH ... CONCURRENTLY`.
- Bulk loading (`COPY`, unlogged tables, drop and recreate indexes), `generate_series` data generation.
- Bloat, `VACUUM`, `autovacuum`, `fillfactor`, HOT updates, table and index size.
- Table inheritance and foreign data wrappers (awareness); parallel query; memory settings (`shared_buffers`, `work_mem`).
- Build: partition `product_views` and `inventory_movements` by month; daily sales materialized view.

## Phase 13: Security and administration  *phase-13*

- Roles, `GRANT / REVOKE`, schema, table and column privileges, `ALTER DEFAULT PRIVILEGES`, least-privilege users (app, migration, read-only).
- Row-level security (`CREATE POLICY`, `USING`, `WITH CHECK`): each seller sees only their rows.
- `pg_hba.conf`, SSL, `scram-sha-256`, SQL injection.
- Backup and restore (`pg_dump`, `pg_dumpall`, `pg_restore`, `pg_basebackup`), WAL, point-in-time recovery.
- Replication (streaming and logical), failover, lag; connection pooling (PgBouncer).
- Monitoring (`pg_stat_*` views), configuration (`postgresql.conf`, `ALTER SYSTEM`, `SHOW`), logging, upgrades.

## Phase 14: Application and capstone  *phase-14*

- Node with `pg` and Prisma: connection strings, one pool per process, parameterised queries, transactions from code, retry on `40001`, error-code mapping (`23505 23503 23502 23514 40001 40P01`), migrations and seeding, N+1, pagination and search endpoints, testing against a real database.
- Capstone flows end to end, in SQL and then in the API: register, search, add to cart, place order (stock reservation, payment, coupons), ship, review, refund, reports.
- Final review: ER diagram of all 28 tables, a list of every index with its purpose, and a mock interview over all phases.

---

## Catalogue A: every SQL statement, and the phase that teaches it

| Statements | Phase |
|---|---|
| `CREATE/ALTER/DROP/TRUNCATE` (schema, database, table, sequence, type, domain), `COMMENT ON` | 1 |
| `INSERT`, `SELECT`, `UPDATE`, `DELETE`, `RETURNING`, `ON CONFLICT`, `MERGE`, `COPY` | 2 |
| `WHERE`, `ORDER BY`, `LIMIT/OFFSET/FETCH`, `DISTINCT [ON]`, `CASE`, `VALUES` | 2, 3 |
| `GROUP BY`, `HAVING`, `GROUPING SETS`, `ROLLUP`, `CUBE` | 4 |
| `JOIN` (all kinds), `LATERAL`, `UNION`, `INTERSECT`, `EXCEPT` | 5 |
| Subqueries, `WITH [RECURSIVE]`, `OVER`, `WINDOW` | 6 |
| `CREATE INDEX [CONCURRENTLY]`, `REINDEX`, `EXPLAIN [ANALYZE]`, `ANALYZE`, `CREATE STATISTICS` | 8 |
| `CREATE EXTENSION`, `tsvector/tsquery` queries | 9 |
| `BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `SET TRANSACTION`, `LOCK`, `SELECT ... FOR ...` | 10 |
| `CREATE VIEW`, `CREATE FUNCTION/PROCEDURE`, `CALL`, `CREATE TRIGGER`, `LISTEN/NOTIFY`, `DO` | 11 |
| `CREATE MATERIALIZED VIEW`, `REFRESH`, `PARTITION BY`, `VACUUM` | 12 |
| `CREATE ROLE`, `GRANT`, `REVOKE`, `CREATE POLICY`, `ALTER SYSTEM`, `SHOW`, `SET` | 13 |

## Catalogue B: functions by family

| Family | Functions | Phase |
|---|---|---|
| Aggregate | see the table in phase 4 | 4 |
| Window | `ROW_NUMBER RANK DENSE_RANK PERCENT_RANK CUME_DIST NTILE LAG LEAD FIRST_VALUE LAST_VALUE NTH_VALUE` | 6 |
| Text | see phase 3 | 3 |
| Numeric | see phase 3 | 3 |
| Date and time | see phase 3 | 3 |
| Conditional | `CASE COALESCE NULLIF GREATEST LEAST` | 3 |
| JSON | `jsonb_build_object jsonb_agg jsonb_set jsonb_each jsonb_array_elements jsonb_path_query to_jsonb` | 9 |
| Array | `ARRAY_AGG UNNEST ARRAY_LENGTH ARRAY_APPEND ARRAY_REMOVE ARRAY_CAT ARRAY_POSITION` | 9 |
| Search | `to_tsvector to_tsquery websearch_to_tsquery ts_rank ts_headline similarity` | 9 |
| Series | `generate_series unnest` | 3 |
| Crypto and ids | `gen_random_uuid crypt gen_salt digest gen_random_bytes` | 1, 11 |
| System | `current_user current_database pg_typeof pg_size_pretty pg_backend_pid pg_sleep` | 0, 13 |

## Progress

- [x] Phase 1 files written (`docs/postgres-shophub/phase-1/`).
- [ ] Phase 1 interview answers reviewed.
- [ ] Phases 0, 2 to 14.

## Every phase has the same README

Each `phase-N/README.md` follows the same layout, so you always know what is coming:

1. Goal, prerequisite, status, tables built
2. **The complete topic list** (numbered `PN-1`, `PN-2`, ... grouped by theme)
3. **Step by step** (steps `N.1`, `N.2`, ... each naming the topics it covers)
4. Interview questions
5. Done-when checklist (tick every topic and answer every question)

Phases 0 and 1 are fully built. Phases 2 to 14 have their README plan now; the SQL files for a phase
(`01_schema.sql`, `02_seed.sql`, `03_practice.sql` and a lab file) are written when we reach it.
