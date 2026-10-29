# PostgreSQL learning plan (from scratch)

How to use this plan: do one phase at a time, in order. In each phase read the topics, type every query
yourself in `psql` or DBeaver (do not copy and paste), change one word to see what breaks, then answer the
checkpoint questions. A phase is done when you can explain each keyword in its queries without looking.

Practice database: `learndb`, schema `basics` (you already have `basics.products`). Connect with:

```bash
docker exec -it tbn-postgres-1 psql -U postgres -d learndb
```

Suggested pace: 1 phase per 2 to 4 days (about 6 to 8 weeks in total). Phases 0 to 5 are the core that every
interview tests. Phases 6 to 9 are what separates a junior from a mid-level backend developer.

| Phase | Topic | Main outcome |
|---|---|---|
| 0 | Setup and `psql` tour | Comfortable in the terminal |
| 1 | Data types and tables (DDL) | Create and change tables with correct constraints |
| 2 | Reading and changing data (DML) | Write all basic CRUD queries |
| 3 | Aggregation and grouping | Summaries, counts, totals |
| 4 | Relationships and joins | Combine tables correctly |
| 5 | Subqueries, CTEs, window functions | Solve "top N per group" type problems |
| 6 | Functions and expressions | Strings, dates, numbers, CASE, NULL handling |
| 7 | Database design | Normalization, keys, one-to-many, many-to-many |
| 8 | Indexes and performance | Read a query plan, make queries fast |
| 9 | Transactions, locking, concurrency | ACID, isolation levels, race conditions |
| 10 | Advanced objects | Views, sequences, functions, triggers, JSONB, partitions |
| 11 | Administration | Roles, backup, restore, VACUUM, monitoring |
| 12 | Using Postgres from Node and Prisma | Parameters, pooling, N+1, migrations |

---

## Phase 0: Setup and the `psql` tour

**Goal:** be able to open Postgres, move around, and run a file.

**Concepts**
- Server (the running Postgres process) versus database (a named collection of schemas) versus schema (a
  namespace inside a database, like a folder) versus table.
- Hierarchy: server, database, schema, table, row, column.
- `psql` is the command-line client. Lines starting with a backslash (`\`) are `psql` commands, not SQL, and need
  no semicolon. Real SQL statements end with `;`.

**Commands**

| Command | Word by word |
|---|---|
| `docker exec -it tbn-postgres-1 psql -U postgres -d learndb` | `docker exec` run inside a running container; `-i` keep input open; `-t` give a terminal; `tbn-postgres-1` container name; `psql` the client program; `-U postgres` log in as user postgres; `-d learndb` open database learndb |
| `\l` | list databases |
| `\c learndb` | connect to another database |
| `\dn` | list schemas |
| `\dt basics.*` | list tables in schema basics |
| `\d basics.products` | describe a table: columns, types, constraints, indexes |
| `\du` | list roles (users) |
| `\x` | toggle expanded output (one column per line) |
| `\timing` | show how long each statement takes |
| `\i file.sql` | run a file (path on the machine where `psql` runs) |
| `\q` | quit |

Run a file from your Mac into the container (the file is read on your Mac):

```bash
docker exec -i tbn-postgres-1 psql -U postgres -d learndb < file.sql
```

**Practice:** list databases, create a schema (next phase), describe `basics.products`, turn on `\timing`.

**Checkpoint:** What is the difference between a database and a schema? Why does `\dt` need no semicolon?

---

## Phase 1: Data types and tables (DDL)

**Goal:** design a table with the right types and constraints.

DDL means Data Definition Language: statements that define structure (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`).

### 1.1 Schemas and databases

```sql
CREATE SCHEMA IF NOT EXISTS basics;
CREATE DATABASE learndb;
DROP SCHEMA basics CASCADE;
```

| Word | Meaning |
|---|---|
| `CREATE SCHEMA` | make a new namespace |
| `IF NOT EXISTS` | do nothing instead of erroring when it already exists |
| `DROP` | delete an object |
| `CASCADE` | also delete everything that depends on it (dangerous) |

`CREATE DATABASE` cannot run inside a transaction block.

### 1.2 Data types you must know

| Type | Use | Notes |
|---|---|---|
| `SMALLINT`, `INTEGER`, `BIGINT` | whole numbers (2, 4, 8 bytes) | `INTEGER` is the default choice |
| `NUMERIC(p,s)` | exact decimals, money | `NUMERIC(10,2)`: 10 digits in total, 2 after the point |
| `REAL`, `DOUBLE PRECISION` | approximate decimals | never for money (rounding errors) |
| `TEXT` | any length text | in Postgres `TEXT` and `VARCHAR(n)` perform the same |
| `VARCHAR(n)`, `CHAR(n)` | text with a limit | `CHAR` pads with spaces, rarely wanted |
| `BOOLEAN` | true, false, NULL | |
| `DATE` | calendar date | |
| `TIMESTAMP` | date and time, no zone | |
| `TIMESTAMPTZ` | date and time with zone | the recommended type for "when did it happen" |
| `UUID` | 128-bit id | `gen_random_uuid()` creates one |
| `JSONB` | JSON stored in binary form, indexable | prefer over `JSON` |
| `ARRAY` (e.g. `TEXT[]`) | list in one column | |
| `ENUM` | fixed list of values | created with `CREATE TYPE` |
| `SERIAL`, `GENERATED ... AS IDENTITY` | auto-incrementing id | identity is the modern form |

### 1.3 CREATE TABLE, line by line

```sql
CREATE TABLE basics.customers (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT        NOT NULL,
  email      TEXT        NOT NULL UNIQUE,
  age        INTEGER     CHECK (age >= 0),
  is_active  BOOLEAN     NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

| Word | Meaning |
|---|---|
| `CREATE TABLE basics.customers` | make a table named customers in schema basics |
| `id BIGINT` | column name then its type |
| `GENERATED ALWAYS AS IDENTITY` | Postgres numbers the rows 1, 2, 3 for you; you cannot insert your own id |
| `PRIMARY KEY` | unique plus not null; identifies the row; creates an index |
| `NOT NULL` | the column must have a value |
| `UNIQUE` | no two rows can share this value (several NULLs are allowed) |
| `CHECK (age >= 0)` | the row is rejected if the condition is false |
| `DEFAULT true` | the value used when the insert does not give one |
| `now()` | current date and time |

### 1.4 ALTER, TRUNCATE, DROP

```sql
ALTER TABLE basics.customers ADD COLUMN phone TEXT;
ALTER TABLE basics.customers ALTER COLUMN phone SET NOT NULL;
ALTER TABLE basics.customers RENAME COLUMN phone TO mobile;
ALTER TABLE basics.customers DROP COLUMN mobile;
ALTER TABLE basics.customers ADD CONSTRAINT age_max CHECK (age < 150);
TRUNCATE TABLE basics.customers RESTART IDENTITY;
DROP TABLE IF EXISTS basics.customers;
```

| Word | Meaning |
|---|---|
| `ALTER TABLE` | change an existing table |
| `ADD COLUMN`, `DROP COLUMN` | add or remove a column |
| `ALTER COLUMN ... SET NOT NULL` | change a column rule |
| `RENAME COLUMN ... TO` | rename |
| `ADD CONSTRAINT name ...` | add a named rule |
| `TRUNCATE` | remove all rows fast (no row-by-row delete); `RESTART IDENTITY` resets the counter |
| `DROP TABLE` | delete the table and its data |

### 1.5 The `basics.products` table you already have

Read it again and explain each line yourself: `uuid` primary key with `gen_random_uuid()`, `NUMERIC(10,2)` with a
`CHECK`, `INTEGER` with `DEFAULT 0`, `UNIQUE` sku. (`gen_random_uuid()` is built in from Postgres 13; before that
you needed `CREATE EXTENSION pgcrypto`.)

**Checkpoint:** Why `NUMERIC` and not `DOUBLE PRECISION` for price? What is the difference between `UNIQUE` and
`PRIMARY KEY`? Why prefer `TIMESTAMPTZ`?

---

## Phase 2: Reading and changing data (DML)

DML means Data Manipulation Language: `INSERT`, `SELECT`, `UPDATE`, `DELETE`.

### 2.1 INSERT

```sql
INSERT INTO basics.customers (name, email, age)
VALUES ('Asha', 'asha@example.com', 29),
       ('Ravi', 'ravi@example.com', 35)
RETURNING id, name;
```

| Word | Meaning |
|---|---|
| `INSERT INTO table (columns)` | which table and which columns you are filling |
| `VALUES (...), (...)` | one parenthesised group per row; order matches the column list |
| `RETURNING` | give back the listed columns of the inserted rows (handy for the new id) |

Upsert (insert, or update if it already exists):

```sql
INSERT INTO basics.customers (name, email)
VALUES ('Asha K', 'asha@example.com')
ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;
```

`ON CONFLICT (email)` fires when the unique rule on `email` would be broken; `DO UPDATE` changes the existing row
instead; `EXCLUDED` is the row you tried to insert. `DO NOTHING` skips it instead.

### 2.2 SELECT, clause by clause

```sql
SELECT DISTINCT category, price
FROM basics.products
WHERE is_active = true AND price BETWEEN 100 AND 2000
ORDER BY price DESC, name ASC
LIMIT 5 OFFSET 0;
```

| Clause | Meaning |
|---|---|
| `SELECT` | the columns (or expressions) to return; `*` means all columns |
| `DISTINCT` | remove duplicate result rows |
| `FROM` | the table to read |
| `WHERE` | keep only rows where the condition is true |
| `ORDER BY ... ASC/DESC` | sort ascending (default) or descending; ties use the next column |
| `LIMIT n` | return at most n rows |
| `OFFSET m` | skip the first m rows |
| `AS` | alias: `price * 2 AS double_price` (the word `AS` is optional but keep it; a missing comma becomes an alias) |

Order Postgres evaluates them (not the order you write): `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`,
`DISTINCT`, `ORDER BY`, `LIMIT`. This is why `WHERE` cannot use a `SELECT` alias.

### 2.3 WHERE operators

| Operator | Example | Meaning |
|---|---|---|
| `=`, `<>` or `!=`, `<`, `>`, `<=`, `>=` | `stock >= 10` | comparisons |
| `AND`, `OR`, `NOT` | `a AND (b OR c)` | combine; `AND` binds tighter than `OR`, so use brackets |
| `IN (...)` | `category IN ('Home','Grocery')` | matches any value in the list |
| `NOT IN` | | beware: returns nothing if the list contains NULL |
| `BETWEEN a AND b` | `price BETWEEN 100 AND 500` | inclusive on both ends |
| `LIKE` | `name LIKE 'Apple%'` | `%` = any characters, `_` = exactly one; case-sensitive |
| `ILIKE` | `name ILIKE '%apple%'` | same, ignoring case (Postgres only) |
| `IS NULL`, `IS NOT NULL` | `sku IS NULL` | the only correct way to test NULL (`= NULL` is never true) |
| `IS DISTINCT FROM` | `a IS DISTINCT FROM b` | not-equal that treats NULL as a value |
| `~`, `~*` | `name ~ '^A.*e$'` | regular expression match (case-sensitive, insensitive) |
| `ANY`, `ALL` | `id = ANY(ARRAY[1,2])` | compare with any/all of a list |

Escape a real `%` or `_`: `LIKE '%50\%%'` or `LIKE '%50!%%' ESCAPE '!'`.

### 2.4 Three-valued logic (NULL)

A comparison with NULL gives NULL (unknown), and `WHERE` keeps only rows that are true. So `NULL = NULL` is not
true, `NULL AND false` is false, `NULL OR true` is true. This is behind many bugs: always test `IS NULL`.

### 2.5 UPDATE and DELETE

```sql
UPDATE basics.products
SET stock = stock - 1, is_active = (stock - 1 > 0)
WHERE id = '...'
RETURNING id, stock;

DELETE FROM basics.products
WHERE is_active = false AND stock = 0
RETURNING id;
```

| Word | Meaning |
|---|---|
| `UPDATE table SET col = value` | change columns; the right side can use the old values |
| `WHERE` | which rows; **without it every row changes** |
| `DELETE FROM table WHERE` | remove rows; without `WHERE` it removes all |
| `RETURNING` | show the changed or deleted rows |

Safe habit: run the same `WHERE` as a `SELECT` first, and try destructive statements inside
`BEGIN; ... ROLLBACK;`.

**Checkpoint:** Why is `WHERE col = NULL` wrong? What does `OFFSET` cost on a big table? What does
`ON CONFLICT` replace?

---

## Phase 3: Aggregation and grouping

**Aggregate functions** reduce many rows to one value.

| Function | Result |
|---|---|
| `COUNT(*)` | number of rows |
| `COUNT(col)` | number of rows where `col` is not NULL |
| `COUNT(DISTINCT col)` | number of different values |
| `SUM(col)`, `AVG(col)` | total, mean (NULLs are ignored) |
| `MIN(col)`, `MAX(col)` | smallest, largest |
| `STRING_AGG(col, ', ')` | join the values into one text |
| `ARRAY_AGG(col)` | collect the values into an array |

```sql
SELECT category,
       COUNT(*)                           AS items,
       SUM(stock)                         AS total_stock,
       ROUND(AVG(price), 2)               AS avg_price,
       COUNT(*) FILTER (WHERE is_active)  AS active_items
FROM basics.products
WHERE price > 0
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY total_stock DESC;
```

| Word | Meaning |
|---|---|
| `GROUP BY category` | one output row per distinct category; every selected column must be grouped or aggregated |
| `HAVING` | filters **groups** after aggregation (`WHERE` filters rows before) |
| `FILTER (WHERE ...)` | count or sum only some rows inside one aggregate |
| `ROUND(x, 2)` | round to 2 decimals |

Also learn `GROUP BY ROLLUP (a, b)` and `GROUPING SETS` for subtotals.

**Checkpoint:** `WHERE` versus `HAVING`? `COUNT(*)` versus `COUNT(col)`? Why does selecting an ungrouped column
fail?

---

## Phase 4: Relationships and joins

### 4.1 Foreign keys

Set up the practice tables (type them out):

```sql
CREATE TABLE basics.orders (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES basics.customers (id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'new',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE basics.order_items (
  order_id   BIGINT NOT NULL REFERENCES basics.orders (id) ON DELETE CASCADE,
  product_id UUID   NOT NULL REFERENCES basics.products (id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
```

| Word | Meaning |
|---|---|
| `REFERENCES table (col)` | foreign key: the value must exist in the other table |
| `ON DELETE CASCADE` | deleting the parent deletes the children |
| `ON DELETE RESTRICT` (default `NO ACTION`) | refuse to delete a parent that has children |
| `ON DELETE SET NULL` | set the child column to NULL |
| `PRIMARY KEY (a, b)` | composite key: the pair must be unique |

### 4.2 Join types

```sql
SELECT c.name, o.id AS order_id, p.name AS product, oi.quantity
FROM basics.customers c
JOIN basics.orders o       ON o.customer_id = c.id
JOIN basics.order_items oi ON oi.order_id   = o.id
JOIN basics.products p     ON p.id          = oi.product_id
WHERE c.id = 1;
```

| Word | Meaning |
|---|---|
| `c`, `o`, `oi`, `p` | table aliases (short names) |
| `JOIN ... ON` | `INNER JOIN`: keep only pairs where the `ON` condition is true |
| `LEFT JOIN` | keep every left row; right columns are NULL when nothing matches |
| `RIGHT JOIN` | the mirror image |
| `FULL JOIN` | keep unmatched rows from both sides |
| `CROSS JOIN` | every left row with every right row (a × b rows) |
| self join | join a table to itself with two aliases (e.g. employee and manager) |
| `USING (col)` | shorthand for `ON a.col = b.col` when the names match |

Find rows with no match (customers without orders):

```sql
SELECT c.name
FROM basics.customers c
LEFT JOIN basics.orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

### 4.3 Set operations

`UNION` (combine, remove duplicates), `UNION ALL` (combine, keep duplicates, faster), `INTERSECT` (in both),
`EXCEPT` (in the first, not in the second). Both queries need the same number and types of columns.

**Checkpoint:** INNER versus LEFT join? Why does a filter on the right table in `WHERE` turn a `LEFT JOIN` into an
inner join (put it in `ON`)? `UNION` versus `UNION ALL`?

---

## Phase 5: Subqueries, CTEs, window functions

### 5.1 Subqueries

```sql
-- scalar subquery: returns one value
SELECT name FROM basics.products WHERE price > (SELECT AVG(price) FROM basics.products);

-- IN subquery
SELECT name FROM basics.customers WHERE id IN (SELECT customer_id FROM basics.orders);

-- EXISTS: true if the subquery returns any row (stops at the first match, safe with NULL)
SELECT name FROM basics.customers c
WHERE EXISTS (SELECT 1 FROM basics.orders o WHERE o.customer_id = c.id);
```

A subquery that uses columns from the outer query (like `c.id` above) is a **correlated subquery**.

### 5.2 CTEs (WITH queries)

```sql
WITH order_totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM basics.order_items
  GROUP BY order_id
)
SELECT o.id, o.status, t.total
FROM basics.orders o
JOIN order_totals t ON t.order_id = o.id
ORDER BY t.total DESC;
```

`WITH name AS (query)` gives a query a name you can use below like a temporary table. Recursive CTEs
(`WITH RECURSIVE`) walk trees such as categories or employee-manager chains.

### 5.3 Window functions

A window function computes a value across a set of related rows **without collapsing them** (unlike
`GROUP BY`).

```sql
SELECT name, category, price,
       ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn,
       RANK()       OVER (PARTITION BY category ORDER BY price DESC) AS rnk,
       SUM(price)   OVER (PARTITION BY category)                     AS category_total,
       LAG(price)   OVER (ORDER BY created_at)                       AS previous_price
FROM basics.products;
```

| Word | Meaning |
|---|---|
| `OVER (...)` | marks it as a window function and defines the window |
| `PARTITION BY` | split the rows into groups (the window restarts per group) |
| `ORDER BY` (inside `OVER`) | order within each group |
| `ROW_NUMBER()` | 1, 2, 3 with no ties |
| `RANK()` | ties share a rank and leave a gap (1, 1, 3) |
| `DENSE_RANK()` | ties share a rank with no gap (1, 1, 2) |
| `LAG(col)`, `LEAD(col)` | the value from the previous or next row |
| `SUM(...) OVER` | a running or group total |

Top 1 per group (the classic):

```sql
SELECT * FROM (
  SELECT p.*, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn
  FROM basics.products p
) ranked
WHERE rn = 1;
```

Same pattern removes duplicates (you already practised it).

**Checkpoint:** `EXISTS` versus `IN`? `ROW_NUMBER` versus `RANK` versus `DENSE_RANK`? `GROUP BY` versus window
function?

---

## Phase 6: Functions and expressions

| Area | Learn these |
|---|---|
| Text | `LENGTH`, `UPPER`, `LOWER`, `TRIM`, `SUBSTRING(s FROM 1 FOR 3)`, `POSITION`, `REPLACE`, `SPLIT_PART`, `CONCAT` or `\|\|`, `LPAD`, `INITCAP`, `REGEXP_REPLACE` |
| Numbers | `ROUND`, `CEIL`, `FLOOR`, `ABS`, `MOD` or `%`, `POWER`, `RANDOM()` |
| Dates | `now()`, `CURRENT_DATE`, `DATE_TRUNC('month', ts)`, `EXTRACT(year FROM ts)`, `AGE(a, b)`, `ts + INTERVAL '7 days'`, `TO_CHAR(ts, 'YYYY-MM-DD')`, `AT TIME ZONE 'Asia/Kolkata'` |
| Casting | `price::TEXT`, `CAST('12' AS INTEGER)`, `'2026-10-01'::DATE` |
| NULL handling | `COALESCE(a, b, 0)` first non-NULL; `NULLIF(a, 0)` NULL when equal (avoids divide by zero) |
| Conditions | `CASE WHEN ... THEN ... ELSE ... END` |

```sql
SELECT name,
       CASE
         WHEN stock = 0   THEN 'out of stock'
         WHEN stock < 20  THEN 'low'
         ELSE                  'ok'
       END AS stock_level,
       COALESCE(sku, 'NO-SKU') AS sku_or_default,
       DATE_TRUNC('month', create_at) AS month
FROM basics.products;
```

`CASE` checks the `WHEN` lines top to bottom and returns the first match. `COALESCE` replaces NULL. `DATE_TRUNC`
rounds a timestamp down to the start of the month.

**Checkpoint:** `COALESCE` versus `NULLIF`? `DATE` versus `TIMESTAMPTZ` arithmetic? What does `::` do?

---

## Phase 7: Database design

- **Normalization**: store each fact once.
  - 1NF: no repeating groups or lists in one cell; each column holds one value.
  - 2NF: every non-key column depends on the **whole** key (matters for composite keys).
  - 3NF: non-key columns depend only on the key, not on other non-key columns.
  - Denormalize on purpose (copy data) only to speed up reads, and keep copies in sync.
- **Keys**: primary key (natural versus surrogate id; `UUID` versus `BIGINT IDENTITY`), foreign key, unique key,
  composite key.
- **Relationships**: one-to-many (foreign key on the many side); one-to-one (foreign key with `UNIQUE`);
  many-to-many (a join table such as `order_items` with two foreign keys).
- **Constraints as your safety net**: `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY` keep bad data out even if the
  app has bugs.
- **Soft delete** (`deleted_at` column) versus hard delete; **audit columns** (`created_at`, `updated_at`).
- **ER diagram**: draw boxes (tables) and lines (relationships) before writing SQL.

**Practice:** model a library (books, authors, members, loans) on paper, then create it.

**Checkpoint:** Normalise a table that stores `customer_name`, `customer_city`, and a comma-separated list of
products. When would you denormalize? How do you model many-to-many?

---

## Phase 8: Indexes and performance

### 8.1 Reading a plan

```sql
EXPLAIN SELECT * FROM basics.products WHERE sku = 'ELEC-MOUSE-001';
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM basics.products WHERE sku = 'ELEC-MOUSE-001';
```

| Word | Meaning |
|---|---|
| `EXPLAIN` | show the plan without running the query |
| `ANALYZE` | actually run it and show real times and row counts (it executes `UPDATE` and `DELETE` for real, so wrap those in a transaction and roll back) |
| `BUFFERS` | show how many pages were read from memory or disk |
| `Seq Scan` | reads the whole table |
| `Index Scan` / `Index Only Scan` | uses an index (the second never touches the table) |
| `Bitmap Heap Scan` | collects index matches, then reads table pages in order |
| `cost=a..b` | the planner's estimate (unit-less) |
| `rows=` | estimated rows; a big gap from actual means stale statistics (run `ANALYZE`) |

### 8.2 Creating indexes

```sql
CREATE INDEX idx_orders_customer ON basics.orders (customer_id);
CREATE UNIQUE INDEX idx_products_sku ON basics.products (sku);
CREATE INDEX idx_orders_cust_date ON basics.orders (customer_id, created_at DESC);
CREATE INDEX idx_active_products ON basics.products (name) WHERE is_active;
CREATE INDEX idx_lower_email ON basics.customers (LOWER(email));
CREATE INDEX CONCURRENTLY idx_x ON basics.orders (status);
```

| Kind | Meaning |
|---|---|
| plain index | B-tree, good for `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, prefix `LIKE 'abc%'` |
| composite `(a, b)` | helps filters on `a`, or `a` and `b`, but not `b` alone (leftmost-prefix rule) |
| partial (`WHERE ...`) | indexes only some rows; small and fast |
| expression (`LOWER(email)`) | matches queries that use the same expression |
| `CONCURRENTLY` | builds without blocking writes (slower; cannot be inside a transaction) |
| GIN | for `JSONB`, arrays, full-text search, trigram (`pg_trgm`) |
| GiST, BRIN, hash | special cases: geometry, huge time-ordered tables, equality only |

### 8.3 Rules of thumb

- Index columns used in `WHERE`, `JOIN ... ON`, and `ORDER BY`. Foreign key columns are **not** indexed
  automatically in Postgres, so index them.
- Every index slows writes and costs disk. Drop unused ones (`pg_stat_user_indexes`).
- Selecting few rows from a big table uses an index; selecting most rows uses a sequential scan, and that is fine.
- Leading wildcards (`LIKE '%abc'`) cannot use a B-tree; use `pg_trgm`:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm ON basics.products USING gin (name gin_trgm_ops);
```

- Full-text search: `to_tsvector('english', text) @@ to_tsquery('english', 'apple & juice')` with a GIN index
  (PrepHub's `Entry.searchVector` column does this).
- Pagination: `OFFSET` gets slower the deeper you go; keyset pagination
  (`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20`) stays fast.
- Fixes for slow queries: add or change an index, select only needed columns, avoid functions on indexed columns
  in `WHERE` (`WHERE LOWER(email) = ...` needs an expression index), avoid N+1, rewrite `NOT IN` as
  `NOT EXISTS`, run `ANALYZE`.

**Checkpoint:** When does Postgres ignore an index? Explain the leftmost-prefix rule. Why is `OFFSET 100000` slow?
How do you find the slowest queries (`pg_stat_statements`)?

---

## Phase 9: Transactions, locking, concurrency

### 9.1 Transactions and ACID

```sql
BEGIN;
UPDATE basics.products SET stock = stock - 1 WHERE sku = 'ELEC-MOUSE-001' AND stock > 0;
INSERT INTO basics.orders (customer_id) VALUES (1);
COMMIT;      -- or ROLLBACK;
```

`BEGIN` starts a transaction; `COMMIT` makes everything permanent; `ROLLBACK` throws everything away. Without
`BEGIN`, every statement is its own transaction (autocommit). `SAVEPOINT name` / `ROLLBACK TO name` undo part.

ACID: **A**tomic (all or nothing), **C**onsistent (constraints always hold), **I**solated (concurrent
transactions do not see each other's half work), **D**urable (committed data survives a crash, via the
write-ahead log).

### 9.2 MVCC

Postgres keeps old row versions so readers never block writers. An `UPDATE` writes a new row version; the old one
is cleaned up later by `VACUUM`.

### 9.3 Isolation levels

| Level | Prevents | Notes |
|---|---|---|
| `READ COMMITTED` (default) | dirty reads | each statement sees data committed before it started |
| `REPEATABLE READ` | plus non-repeatable and phantom reads | one snapshot for the whole transaction; may fail with a serialization error |
| `SERIALIZABLE` | everything | as if run one after another; retry on failure |

`BEGIN ISOLATION LEVEL REPEATABLE READ;` sets it.

### 9.4 Locks and race conditions

- `SELECT ... FOR UPDATE` locks the selected rows until the transaction ends (others wait).
- `FOR UPDATE SKIP LOCKED` skips locked rows (job queues). `NOWAIT` errors instead of waiting.
- Atomic update (`SET stock = stock - 1 WHERE stock > 0`) needs no explicit lock.
- Optimistic locking: a `version` column checked in the `WHERE` of the update.
- Advisory locks: `pg_advisory_xact_lock(key)` for your own application-level locks.
- **Deadlock**: two transactions each wait for a lock the other holds; Postgres kills one. Avoid by locking rows in
  the same order everywhere and keeping transactions short.

Link to your Node race-condition notes and `repo.example-order.ts` (`placeNaive`, `placeAtomic`,
`placeWithRowLock`, `placeOptimistic`).

**Checkpoint:** What problem does each isolation level solve? `FOR UPDATE` versus optimistic locking? What is a
deadlock and how do you avoid it? What does `VACUUM` do?

---

## Phase 10: Advanced objects

- **Views**: `CREATE VIEW v AS SELECT ...;` a saved query you read like a table. `CREATE MATERIALIZED VIEW`
  stores the result; refresh with `REFRESH MATERIALIZED VIEW`.
- **Sequences**: `CREATE SEQUENCE s;`, `nextval('s')`, `currval('s')`. Identity columns use them internally.
  Sequences skip numbers on rollback; do not rely on gap-free ids.
- **Functions** (PL/pgSQL):

```sql
CREATE OR REPLACE FUNCTION basics.discounted(price NUMERIC, pct NUMERIC)
RETURNS NUMERIC
LANGUAGE sql
IMMUTABLE
AS $$ SELECT ROUND(price * (1 - pct / 100), 2) $$;

SELECT name, basics.discounted(price, 10) FROM basics.products;
```

  `RETURNS` the result type; `LANGUAGE` sql or plpgsql; `IMMUTABLE` same input always gives the same output (lets
  the planner optimise); `$$ ... $$` is a quote for the body.
- **Procedures**: `CREATE PROCEDURE ... ; CALL name(...)`; they may commit inside.
- **Triggers**: run a function automatically on `INSERT`/`UPDATE`/`DELETE`, for example to maintain
  `updated_at`:

```sql
CREATE FUNCTION basics.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE TRIGGER trg_touch BEFORE UPDATE ON basics.customers
FOR EACH ROW EXECUTE FUNCTION basics.touch_updated_at();
```

  `NEW` is the row being written, `OLD` the previous one; `BEFORE` can change the row, `AFTER` reacts to it.
- **JSONB**: `data->'key'` (JSON), `data->>'key'` (text), `data @> '{"a":1}'` (contains),
  `jsonb_set`, `jsonb_each`; index with GIN.
- **Arrays**: `tags TEXT[]`, `'x' = ANY(tags)`, `UNNEST(tags)`, `tags @> ARRAY['a']`.
- **Enums and domains**: `CREATE TYPE status AS ENUM ('new','paid');`.
- **Partitioning**: `PARTITION BY RANGE (created_at)` splits a huge table into smaller physical tables.
- **Generated columns**: `total NUMERIC GENERATED ALWAYS AS (price * qty) STORED`.
- **Row-level security** (policies) and **foreign data wrappers**: know what they are.

**Checkpoint:** View versus materialized view? When would you avoid triggers? JSONB versus a normal column?

---

## Phase 11: Administration

- **Roles and privileges**: `CREATE ROLE app LOGIN PASSWORD '...';`, `GRANT SELECT, INSERT ON TABLE t TO app;`,
  `REVOKE`, `GRANT USAGE ON SCHEMA basics TO app;`. Give the application the least privileges it needs, never the
  superuser.
- **Backup**: logical with `pg_dump` and `pg_dumpall`; restore with `psql` or `pg_restore`.

```bash
docker exec tbn-postgres-1 pg_dump -U postgres -d learndb > learndb_backup.sql
```

  Physical backups and point-in-time recovery use the write-ahead log (WAL) archive.
- **VACUUM and autovacuum**: remove dead row versions; `VACUUM (ANALYZE)` also refreshes statistics.
- **Monitoring views**: `pg_stat_activity` (who is running what), `pg_stat_statements` (slowest queries),
  `pg_locks`, `pg_stat_user_tables`, `pg_size_pretty(pg_database_size('learndb'))`.
- **Cancel a stuck query**: `SELECT pg_cancel_backend(pid);` (gentle) or `pg_terminate_backend(pid)`.
- **Config**: `SHOW max_connections;`, `postgresql.conf`, `pg_hba.conf` (who may connect from where).
- **Replication**: a primary sends the WAL to read replicas (scale reads, high availability); know the words
  streaming replication, failover, replication lag.
- **Connection pooling**: each connection is an OS process and is expensive, so use a pool (app-side pool or
  PgBouncer).

**Checkpoint:** What is the WAL? Logical versus physical backup? Why use a pooler? What does autovacuum do?

---

## Phase 12: Using Postgres from Node and Prisma

- **Parameterised queries** stop SQL injection: `pool.query('SELECT * FROM t WHERE id = $1', [id])`. Never build
  SQL by joining strings. Prisma always parameterises (except careless `$queryRawUnsafe`).
- **Connection pool**: one `Pool` / one `PrismaClient` per process, not per request.
- **N+1 queries**: avoid with `include`/`select`, a join, or `WHERE id IN (...)`.
- **Transactions in code**: `prisma.$transaction([...])` or interactive `$transaction(async (tx) => ...)`; keep
  them short.
- **Migrations**: versioned schema changes (`prisma migrate`); never edit a migration that is already applied.
  Make changes backward compatible (add a column, backfill, then enforce).
- **Pagination and search** in an API: keyset pagination, `ILIKE`, full-text with a GIN index.
- **Error codes**: unique violation `23505` (Prisma `P2002`), foreign key `23503`, not-null `23502`, serialization
  failure `40001`, deadlock `40P01`; map them to proper HTTP status codes.
- **PrepHub tie-in**: read `apps/api/prisma/schema.prisma`, run `\d "Entry"` against the `prephub` database, find
  the `searchVector` generated column and its GIN index, and read `repo.example-order.ts`.

**Checkpoint:** How does a parameterised query prevent injection? Why one pool per process? How do you migrate a
column rename with no downtime?

---

## Practice projects (after the phases)

1. **Library system**: books, authors, members, loans; queries for overdue loans and most borrowed books.
2. **Shop**: extend `customers`, `orders`, `order_items`, `products`; revenue per month, top customers, products
   never sold, running totals.
3. **Performance lab**: insert 1,000,000 rows with `generate_series`, then compare `EXPLAIN ANALYZE` before and
   after each index.

```sql
INSERT INTO basics.orders (customer_id, status)
SELECT (random() * 9 + 1)::int, 'new' FROM generate_series(1, 1000000);
```

`generate_series(1, n)` produces the numbers 1 to n, one per row; it is the easiest way to create test data.

## Interview readiness checklist

- [ ] Write INNER/LEFT joins, `GROUP BY`/`HAVING`, and a subquery from memory.
- [ ] Top N per group with `ROW_NUMBER`; delete duplicates with a CTE.
- [ ] Explain ACID, the isolation levels, and one race condition fix.
- [ ] Read an `EXPLAIN ANALYZE` and name the fix for a sequential scan.
- [ ] Explain normalization, keys, and an index trade-off.
- [ ] Explain N+1, SQL injection, and connection pooling.
