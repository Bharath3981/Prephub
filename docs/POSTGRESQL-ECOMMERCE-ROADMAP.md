# PostgreSQL with real-time data: the "ShopHub" e-commerce roadmap

This is version 2 of the learning plan. [POSTGRESQL-LEARNING-PLAN.md](POSTGRESQL-LEARNING-PLAN.md) (version 1) teaches
each topic with small tables. This file replaces the small tables with **one realistic dataset** (an Amazon or
Flipkart style shop) so that every topic is practised on data that behaves like production: users, addresses,
products, stock, orders, payments, reviews, search, recommendations and audit logs.

Version 1 already mentioned triggers, GIN indexes and composite keys, but only briefly. Here every one of them has
its own section, its own table to practise on, and a checkbox.

## 1. Which dataset, and why

| Dataset | Covers well | Misses |
|---|---|---|
| **E-commerce (recommended)** | Almost everything: 1:N, M:N, self-reference, composite keys, stock races, payments (transactions), JSONB, arrays, full-text and trigram search, window functions, partitioning, triggers, audit, queues, RLS | Range types and exclusion constraints (use the railway add-on) |
| Railway booking | Seat booking races, time ranges, exclusion constraints, overlapping intervals | Search, recommendations, payments |
| School | Grades, pivot reports, simple 1:N and M:N | Concurrency, performance, JSONB |
| HR / employees | Org-chart recursion, salary window functions | Orders, stock, search |
| Software company (projects, tasks) | Hierarchies, status workflows, audit | Volume, search |

**Use e-commerce as the main dataset.** It is the only one where all of the topics below appear naturally. Add the
railway data later as a small add-on for range types, and the HR data for a recursive org chart, if you want extra
practice.

## 2. The schema (`shop`): 28 tables in 7 modules

Create it in its own schema: `CREATE SCHEMA shop;`. Names below are suggestions.

| Module | Tables | What they teach |
|---|---|---|
| **A. Identity** | `users`, `addresses`, `sellers`, `staff` | 1:N (user has many addresses), `UNIQUE` email, `CHECK`, partial unique index ("one default address per user"), citext/lower-case email, soft delete, roles |
| **B. Catalog** | `categories` (self-reference tree), `brands`, `products`, `product_variants`, `product_images`, `tags`, `product_tags` | Self-referencing foreign key and recursive CTE, `JSONB` attributes, `TEXT[]` arrays, `ENUM`, M:N with **composite primary key** `(product_id, tag_id)`, **composite unique** `(product_id, color, size)`, generated columns |
| **C. Inventory** | `warehouses`, `inventory` (composite PK `(variant_id, warehouse_id)`), `inventory_movements` (ledger) | `CHECK (qty >= 0)`, atomic update, `SELECT FOR UPDATE`, optimistic locking, partitioned ledger |
| **D. Cart and wishlist** | `carts`, `cart_items`, `wishlists`, `wishlist_items` | Composite keys, upsert (`ON CONFLICT`), M:N |
| **E. Orders and money** | `orders`, `order_items` (composite PK `(order_id, line_no)`), `order_status_history`, `payments`, `shipments`, `refunds`, `coupons`, `coupon_redemptions` | Multi-table transactions, `ENUM` status workflow, `NUMERIC(12,2)`, generated `line_total`, triggers for status history, idempotency key `UNIQUE`, `FOREIGN KEY` actions |
| **F. Reviews, search, recommendations** | `reviews`, `review_votes`, `product_views` (event stream), `search_queries` (log), `co_purchases` (materialized view) | `UNIQUE (user_id, product_id)`, rating `CHECK`, aggregates, window functions, self-join "bought together", materialized view, BRIN on time-ordered events |
| **G. Platform** | `audit_log`, `outbox_events` | Trigger-written audit, `JSONB` diff, job queue with `SKIP LOCKED`, `LISTEN/NOTIFY` |

### Key columns worth designing carefully

- `users(id UUID PK, email, password_hash, created_at, deleted_at)`
- `addresses(id, user_id FK, line1, city, postal_code, is_default BOOLEAN)` with
  `CREATE UNIQUE INDEX ... ON addresses (user_id) WHERE is_default`
- `products(id, seller_id FK, brand_id FK, category_id FK, title, description, attributes JSONB, search_vector tsvector GENERATED, created_at)`
- `product_variants(id, product_id FK, sku UNIQUE, color, size, price NUMERIC(12,2) CHECK (price >= 0), UNIQUE (product_id, color, size))`
- `orders(id, user_id FK, shipping_address_id FK, status order_status, total NUMERIC(12,2), placed_at TIMESTAMPTZ, version INT)`
- `order_items(order_id FK, line_no INT, variant_id FK, quantity INT CHECK (quantity > 0), unit_price NUMERIC(12,2), line_total NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED, PRIMARY KEY (order_id, line_no))`
- `payments(id, order_id FK, amount, status, idempotency_key UNIQUE, provider_ref, created_at)`
- `reviews(id, user_id FK, product_id FK, rating SMALLINT CHECK (rating BETWEEN 1 AND 5), body, created_at, UNIQUE (user_id, product_id))`

## 3. Build order (10 modules, each ends with a checklist)

| # | Module | You build | Main topics |
|---|---|---|---|
| 1 | Users and addresses | Module A | DDL, data types, PK, FK, UNIQUE, CHECK, DEFAULT, INSERT/UPDATE/DELETE, `RETURNING`, upsert |
| 2 | Catalog | Module B | Self-reference, recursive CTE, JSONB, arrays, enums, composite PK/unique, M:N, generated columns |
| 3 | Cart and orders | D, E | Joins (all types), aggregates, `GROUP BY`, `HAVING`, subqueries, set operations, composite keys, `FILTER`, `ROLLUP` |
| 4 | Stock and payments | C and payments | Transactions, isolation levels, locks, races, deadlocks, idempotency, retries |
| 5 | Reviews and recommendations | F | Window functions, `LATERAL`, self-join, `DISTINCT ON`, materialized views |
| 6 | Search | search columns and indexes | `LIKE`, `ILIKE`, regex, `pg_trgm`, full-text search, GIN, ranking, autocomplete |
| 7 | Performance | load 1M+ rows | `EXPLAIN ANALYZE`, every index type, partial/covering/expression, keyset pagination, partitioning, BRIN, statistics |
| 8 | Programmability | G | Views, functions, procedures, **triggers**, `LISTEN/NOTIFY`, outbox queue, cursors, dynamic SQL |
| 9 | Security and operations | all | Roles, grants, RLS, backup and restore, `VACUUM`, replication, monitoring, tuning |
| 10 | Application layer | PrepHub / Node | Parameters, pooling, N+1, migrations, error codes, Prisma |

Seed volume plan: start with a few hand-written rows per table (modules 1 to 3), then use `generate_series` to reach
about 100k users, 50k products, 1M orders and 5M product views before module 7.

## 4. The full topic checklist

Each line is a topic. The text after the arrow says where in ShopHub you practise it. Tick them off as you go.

### A. Foundations

- [ ] Server, database, schema, table, row, column; `search_path` → create `shop`, set the path
- [ ] `psql` meta-commands (`\dt \d \dn \df \dv \di \x \timing \copy`) → daily use
- [ ] Numeric types (`SMALLINT INTEGER BIGINT NUMERIC REAL DOUBLE PRECISION`) → money in `NUMERIC(12,2)`
- [ ] Text types (`TEXT VARCHAR CHAR`), `citext` → email, titles
- [ ] Boolean, `DATE`, `TIME`, `TIMESTAMP`, `TIMESTAMPTZ`, `INTERVAL` → `placed_at`, delivery windows
- [ ] `UUID`, `gen_random_uuid()` → ids
- [ ] `JSON` versus `JSONB` → `products.attributes`
- [ ] Arrays → `products.keywords TEXT[]`
- [ ] `ENUM` and `CREATE DOMAIN` → `order_status`, `email` domain
- [ ] Range types (`int4range`, `tstzrange`) → coupon validity period (or the railway add-on)
- [ ] Custom composite types → `money_amount (value, currency)`
- [ ] `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME`, `COMMENT ON` → every module
- [ ] Identity columns, `SERIAL`, sequences (`nextval`, `setval`, gaps) → invoice numbers
- [ ] Generated columns (`GENERATED ALWAYS AS ... STORED`) → `line_total`, `search_vector`
- [ ] Constraints: `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT` → all tables
- [ ] **Composite primary key** → `order_items`, `cart_items`, `product_tags`, `inventory`
- [ ] **Composite unique** and **composite foreign key** → `product_variants (product_id, color, size)`
- [ ] Foreign keys and actions (`CASCADE`, `RESTRICT`, `SET NULL`, `SET DEFAULT`, `DEFERRABLE`) → delete a user, an order, a category
- [ ] Self-referencing foreign key → `categories.parent_id`
- [ ] `UNIQUE NULLS NOT DISTINCT` (Postgres 15) → unique optional coupon code
- [ ] Exclusion constraints (`EXCLUDE USING gist`) → no overlapping coupon periods (needs `btree_gist`)
- [ ] Naming constraints, adding constraints `NOT VALID` then `VALIDATE` → online migrations

### B. Querying

- [ ] `SELECT`, aliases, expressions, `DISTINCT`, `DISTINCT ON` → latest order per user
- [ ] `WHERE` operators, `AND/OR/NOT`, `IN`, `BETWEEN`, `IS NULL`, `IS DISTINCT FROM` → catalog filters
- [ ] `LIKE`, `ILIKE`, `SIMILAR TO`, regex (`~`, `~*`) → product title search
- [ ] Three-valued logic (`NULL`), `COALESCE`, `NULLIF` → optional fields, safe division
- [ ] `ORDER BY` (multi-column, `NULLS FIRST/LAST`), `LIMIT`, `OFFSET`, `FETCH FIRST` → listings
- [ ] Keyset (seek) pagination → infinite scroll
- [ ] Aggregates (`COUNT SUM AVG MIN MAX STRING_AGG ARRAY_AGG`), `FILTER` → sales reports
- [ ] `GROUP BY`, `HAVING`, `GROUPING SETS`, `ROLLUP`, `CUBE` → sales by month and category with totals
- [ ] Statistical/ordered-set aggregates (`PERCENTILE_CONT`, `MODE`) → median order value
- [ ] Joins: inner, left, right, full, cross, self, `USING`, natural (and why to avoid it) → orders with users, items, products
- [ ] `LATERAL` joins → top 3 reviews per product
- [ ] Set operations (`UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`) → users who bought A but not B
- [ ] Subqueries: scalar, `IN`, `EXISTS`, `NOT EXISTS`, `ANY/ALL`, correlated → products never ordered
- [ ] CTEs (`WITH`), `MATERIALIZED` / `NOT MATERIALIZED`, recursive CTEs → category tree, breadcrumbs
- [ ] Data-modifying CTEs (`WITH ins AS (INSERT ... RETURNING)`) → create order and items in one statement
- [ ] Window functions: `ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE`, frames (`ROWS BETWEEN`) → running revenue, rank within category, month-over-month growth
- [ ] `VALUES` lists, `generate_series`, `unnest`, `ARRAY` functions → test data, tag lists
- [ ] `CASE`, casting (`::`, `CAST`), string, math, date functions (`date_trunc`, `extract`, `age`, `AT TIME ZONE`) → reports
- [ ] JSONB operators (`-> ->> @> ? #>`), `jsonb_set`, `jsonb_each`, `jsonb_agg`, `jsonb_build_object` → attribute filters, API-shaped results
- [ ] Full-text search (`to_tsvector`, `to_tsquery`, `websearch_to_tsquery`, `ts_rank`, `ts_headline`) → search box
- [ ] Trigram similarity (`pg_trgm`, `%`, `similarity`) → typo-tolerant search, "did you mean"
- [ ] Recommendations with SQL: co-purchase self-join, "users also viewed" → module 5

### C. Writing data

- [ ] `INSERT` (multi-row, `INSERT ... SELECT`, `DEFAULT VALUES`, `RETURNING`) → seeding
- [ ] Upsert: `ON CONFLICT DO NOTHING / DO UPDATE`, `EXCLUDED` → add to cart, increment quantity
- [ ] `UPDATE ... FROM`, `UPDATE ... RETURNING` → bulk price change
- [ ] `DELETE ... USING`, deleting duplicates with window functions → clean imported data
- [ ] `MERGE` (Postgres 15) → sync a supplier price feed
- [ ] `COPY` and `\copy` (CSV in and out), bulk loading tips → import 1M rows
- [ ] `TRUNCATE ... RESTART IDENTITY CASCADE` → reset a test database

### D. Database design

- [ ] ER diagrams (crow's foot) → draw ShopHub before building it
- [ ] 1NF, 2NF, 3NF, BCNF with examples → fix a bad flat "orders" sheet
- [ ] Relationships: 1:1, 1:N, M:N, self-referencing → every module
- [ ] Surrogate versus natural keys; UUID versus `BIGINT` → `users.id` versus `sku`
- [ ] Denormalization and counters (`review_count`, `avg_rating`) kept in sync by trigger or job
- [ ] Soft delete (`deleted_at`) and partial indexes on live rows
- [ ] Audit columns, history tables, temporal data (valid-from / valid-to) → price history
- [ ] Money, time zones, currencies; storing prices at order time (`unit_price` copy)
- [ ] Multi-tenancy (sellers see only their rows) → RLS
- [ ] Schema naming conventions; migrations that are safe to deploy

### E. Indexes and performance

- [ ] How a B-tree index works; the leftmost-prefix rule; index selectivity
- [ ] **B-tree** → `orders (user_id, placed_at DESC)`
- [ ] **Hash** → equality lookups on a token
- [ ] **GIN** → `products.attributes` (`jsonb_path_ops`), `keywords` arrays, `search_vector`, trigram on `title`
- [ ] **GiST** → ranges, exclusion constraints, `pg_trgm` alternative
- [ ] **BRIN** → `product_views.viewed_at` (huge, time-ordered)
- [ ] **SP-GiST** → know what it is (prefix/phone number trees)
- [ ] Composite, partial, expression, covering (`INCLUDE`), unique indexes
- [ ] `CREATE INDEX CONCURRENTLY`, `REINDEX`, `DROP INDEX`; finding unused/duplicate indexes
- [ ] `EXPLAIN`, `EXPLAIN ANALYZE`, `BUFFERS`; reading cost, rows, loops, timing
- [ ] Scan types (seq, index, index-only, bitmap) and join algorithms (nested loop, hash, merge)
- [ ] Statistics: `ANALYZE`, `pg_stats`, `CREATE STATISTICS`, why estimates are wrong
- [ ] Slow query hunting: `pg_stat_statements`, `log_min_duration_statement`, `auto_explain`
- [ ] Query rewrites: `EXISTS` versus `IN`, avoiding functions on indexed columns, `SELECT` only needed columns
- [ ] N+1 problem and batching with `= ANY($1)`
- [ ] Partitioning: range (by month), list, hash; partition pruning; attaching/detaching → `inventory_movements`, `product_views`
- [ ] Materialized views, `REFRESH ... CONCURRENTLY` → daily sales, co-purchases
- [ ] Table bloat, `fillfactor`, HOT updates, `VACUUM`, `autovacuum` tuning
- [ ] Memory settings (`shared_buffers`, `work_mem`, `effective_cache_size`), parallel query

### F. Transactions and concurrency

- [ ] ACID in practice; `BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`
- [ ] MVCC: row versions, snapshots, why readers do not block writers
- [ ] Isolation levels: read committed, repeatable read, serializable; anomalies each prevents
- [ ] Locks: row locks, table locks, `LOCK TABLE`, lock queue; `pg_locks`, `pg_stat_activity`
- [ ] `SELECT ... FOR UPDATE / FOR SHARE / NOWAIT / SKIP LOCKED` → stock reservation, job queue
- [ ] Atomic conditional update (`SET qty = qty - 1 WHERE qty > 0`) → last item race
- [ ] Optimistic locking with `version` → concurrent order edits
- [ ] Advisory locks → one-at-a-time jobs
- [ ] Deadlocks: cause, detection, lock ordering → two orders buying the same two items
- [ ] Serialization failures and retry loops (`40001`, `40P01`)
- [ ] Idempotency keys for payments; exactly-once effects
- [ ] Long transactions and why they hurt (bloat, locks)

### G. Programmability

- [ ] Views, updatable views, `WITH CHECK OPTION`, security-barrier views → seller-facing view
- [ ] Materialized views (see E)
- [ ] SQL functions and PL/pgSQL: parameters, `RETURNS`, `RETURNS TABLE`, `SETOF`, `OUT` params, default values
- [ ] Volatility (`IMMUTABLE STABLE VOLATILE`), `STRICT`, `SECURITY DEFINER`, `COST`
- [ ] PL/pgSQL control flow: `IF`, `CASE`, `LOOP`, `FOR`, `EXCEPTION` blocks, `RAISE`, `GET DIAGNOSTICS`
- [ ] Procedures and `CALL`, transaction control inside procedures → nightly archive
- [ ] Cursors and `FOR ... IN SELECT` loops → batch processing
- [ ] Dynamic SQL (`EXECUTE`, `format()`, `%I`, `%L`) and why it is risky
- [ ] **Triggers**: `BEFORE / AFTER / INSTEAD OF`, row versus statement level, `NEW`, `OLD`, `TG_OP`, `WHEN` conditions, `UPDATE OF col`, transition tables (`REFERENCING NEW TABLE`)
  → `updated_at` maintenance, `order_status_history`, stock movements, `audit_log`, recalculating `avg_rating`
- [ ] Trigger pitfalls: recursion, ordering of several triggers, performance, hidden logic
- [ ] Event triggers (DDL) → log schema changes
- [ ] `LISTEN` / `NOTIFY` and the outbox pattern → "order placed" events
- [ ] Rules (know they exist; prefer triggers and views)
- [ ] Extensions: `pgcrypto`, `pg_trgm`, `btree_gist`, `citext`, `uuid-ossp`, `pg_stat_statements`, `postgres_fdw`
- [ ] Foreign data wrappers, table inheritance (awareness)

### H. Security and operations

- [ ] Roles, `LOGIN`, `GRANT/REVOKE`, schema/table/column privileges, `ALTER DEFAULT PRIVILEGES`
- [ ] Least-privilege app user versus migration user versus read-only reporting user
- [ ] Row-level security policies (`CREATE POLICY`, `USING`, `WITH CHECK`) → each seller sees only their orders
- [ ] `pg_hba.conf`, SSL, password hashing (`pgcrypto`, `scram-sha-256`)
- [ ] SQL injection and parameterised queries
- [ ] Backup and restore: `pg_dump`, `pg_dumpall`, `pg_restore`, formats, `pg_basebackup`
- [ ] WAL, checkpoints, point-in-time recovery (concepts)
- [ ] Replication: streaming (physical) and logical; replicas, lag, failover (concepts)
- [ ] Connection limits and pooling (PgBouncer, pool sizing)
- [ ] Monitoring views: `pg_stat_activity`, `pg_stat_user_tables`, `pg_stat_user_indexes`, `pg_stat_bgwriter`, `pg_locks`, `pg_size_pretty`
- [ ] Maintenance: `VACUUM (FULL)`, `ANALYZE`, `REINDEX`, `CLUSTER`, bloat checks
- [ ] Configuration (`postgresql.conf`, `ALTER SYSTEM`, `SHOW`), logging
- [ ] Upgrades and migrations (concepts), `pg_upgrade`, zero-downtime schema changes

### I. Application integration (Node, Prisma, PrepHub)

- [ ] `pg` and Prisma: connection strings, one pool per process
- [ ] Parameterised queries and prepared statements
- [ ] Transactions from code (`$transaction`), retry on serialization failure
- [ ] Error code mapping: `23505` unique, `23503` foreign key, `23502` not null, `23514` check, `40001`, `40P01`
- [ ] Migrations workflow; backward-compatible changes; seeding
- [ ] Pagination APIs (offset versus keyset), search endpoints, N+1 in ORMs
- [ ] Testing against a real database (transaction rollback per test)
- [ ] Applying everything to the PrepHub schema (`Entry.searchVector`, audit log, RBAC tables)

## 5. How to work through it

1. Do one module at a time: create the tables by hand (type, do not paste), insert a few rows, then write 10 to 15
   queries of your own for that module.
2. After each module, answer its checklist items aloud as if in an interview, and tick them.
3. For every slow or surprising query, run `EXPLAIN (ANALYZE, BUFFERS)` and write one line about what you saw.
4. Keep a `shop` folder of numbered `.sql` files (`01_schema.sql`, `02_seed.sql`, ...) so the whole database can be
   rebuilt with one command.

Suggested pace: about 1 week per module for modules 1 to 8, and 1 week each for modules 9 and 10 (roughly 10 weeks).
