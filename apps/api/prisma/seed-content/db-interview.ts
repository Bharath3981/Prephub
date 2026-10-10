import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** Databases interview questions (new topic; SQL was run on PostgreSQL and the numbers are measured). */
export const dbInterview: CategoryDef[] = [
  {
    slug: "databases",
    name: "Databases",
    description: "SQL, indexes, transactions and MongoDB, with e-commerce examples and query plans.",
    sections: [
      interviewSection("Database interview questions with tested SQL and measured query plans.", [
        iq("1. Choosing and modelling", "sql-vs-nosql", "SQL vs NoSQL: how do you choose?", "SQL gives structure, joins and strong guarantees; NoSQL trades some of that for flexible schemas, scale patterns or specialised access.", "EASY", ["SQL", "NoSQL", "Database design"],
`Relational (SQL) databases store data in tables with a fixed schema, enforce relationships and constraints, support joins and ACID transactions, and suit structured, related data such as orders and payments. NoSQL covers several models (document, key-value, wide-column, graph) that favour flexible schemas, horizontal scaling or a specific access pattern. I default to PostgreSQL and choose NoSQL when the data shape or the access pattern clearly fits it.`,
`**Comparison**
| | SQL (PostgreSQL, MySQL) | NoSQL (MongoDB, Redis, DynamoDB, Cassandra, Neo4j) |
|---|---|---|
| Model | Tables, rows, columns | Documents, key-value, wide-column, graph |
| Schema | **Fixed**, enforced (types, NOT NULL, foreign keys) | Flexible; validation optional |
| Relationships | **Joins**, foreign keys | Embed or reference; joins are limited or manual |
| Transactions | **ACID** across rows and tables | Varies (single document, or limited multi-document) |
| Query language | SQL, very expressive (aggregations, window functions) | Per-database API |
| Scaling | Vertical first; read replicas; sharding is harder | Often designed for horizontal scale |
| Consistency | Strong by default | Often tunable, sometimes eventual |
| Best for | Structured, related data, reporting, money | Flexible or nested data, huge scale, caching, specific patterns |

**The NoSQL families**
- **Document (MongoDB):** JSON-like documents, nested data, flexible fields (catalogues, content, user profiles).
- **Key-value (Redis, DynamoDB):** fastest lookup by key (caching, sessions, counters, queues, rate limits).
- **Wide-column (Cassandra):** massive write throughput and time-series style data.
- **Graph (Neo4j):** relationship-heavy queries (recommendations, social graphs, fraud).
- **Search (Elasticsearch):** full-text search and analytics.

**How to decide**
1. **Is the data relational with integrity rules** (customers, orders, payments, inventory)? **SQL.**
2. **Do you need transactions across entities** (place an order and reduce stock together)? **SQL.**
3. **Do you need ad hoc queries and reports?** **SQL.**
4. **Is the shape nested and varies per record, read as a whole** (a CMS page, a product with many attributes)? **Document store** (or PostgreSQL §jsonb§).
5. **Huge volume with simple access by key, or extreme write rates?** **DynamoDB, Cassandra, Redis.**
6. **Need caching, sessions, leaderboards, queues?** **Redis.**
- **Polyglot persistence is normal:** PostgreSQL as the system of record, Redis for cache and rate limits, a search index for text search. PrepHub uses PostgreSQL (with a GIN-indexed full-text column) and plans Redis for caching.

**Modern PostgreSQL blurs the line**
§jsonb§ columns with indexes give document-style flexibility inside a relational model; full-text search, arrays and extensions (§pgvector§) cover many cases people reach for NoSQL for.

**Real-time example**
An e-commerce platform: orders, payments, customers and stock in **PostgreSQL** (relationships and ACID), the product catalogue with highly variable attributes can stay in PostgreSQL §jsonb§ or MongoDB, sessions and the cart cache in **Redis**, and search in **Elasticsearch** or PostgreSQL full-text.

**Common mistakes**
- Choosing NoSQL "because it scales" without a scaling problem.
- Choosing NoSQL for relational data and re-implementing joins and integrity in application code.
- Saying "NoSQL has no schema" (the schema just moves into your code).
- Ignoring consistency requirements for money.

**One-line answer:** use SQL for structured, related data and transactions; use a NoSQL type when the data shape or access pattern clearly fits it, and combine them when needed.`,
          ["Which NoSQL type would you use for a cache and why?", "When is MongoDB a better fit than PostgreSQL?", "What can PostgreSQL jsonb do?", "What does ACID guarantee and which NoSQL stores offer it?", "What is polyglot persistence?"], ["acid-transactions-order-placement", "mongodb-embed-vs-reference-aggregation"]),
        iq("1. Choosing and modelling", "mongodb-embed-vs-reference-aggregation", "MongoDB: embed or reference? Write an aggregation", "Embed data read together and bounded in size; reference data that is shared, large or changes independently; use aggregation pipelines for analytics.", "MEDIUM", ["MongoDB", "Data modelling", "Aggregation"],
`In MongoDB I embed related data in the same document when it is read together, belongs to one parent and stays bounded in size (an order with its line items), and I reference by id when the data is shared, large, unbounded or updated independently (users, products). Aggregation pipelines transform and summarise data in stages such as $match, $group, $lookup and $sort, ideally with $match first so indexes are used.`,
`(The Redis and MongoDB examples in this answer were not executed in this environment, since neither server is installed here; the syntax follows the MongoDB documentation, so try them in §mongosh§ on sample data to see the output.)

**Embed vs reference**
| | Embed (denormalise) | Reference (normalise) |
|---|---|---|
| Shape | Nested objects or arrays inside one document | Separate collections linked by an id |
| Read | **One query, no join** | Multiple queries or §$lookup§ |
| Write | Update one document **atomically** | Several documents (needs a transaction for atomicity) |
| Duplication | Possible (a copy of the product name in each order line) | Single source of truth |
| Limits | **16 MB document limit**; unbounded arrays grow forever | None of that |
| Use when | **One-to-few**, data read together, the child has no life of its own | **One-to-many or many-to-many**, large or unbounded, shared, changes independently |
- **Rule of thumb:** model for your **access patterns**: what do you read together, and what changes together?
- **Order example:** embed the line items (with the product name and the price **at purchase time**, which should not change later) in the order; **reference** the customer and the product ids.
§§§js
{
  _id: ObjectId("..."),
  customerId: ObjectId("..."),                     // reference
  status: "paid",
  createdAt: ISODate("2026-01-05"),
  items: [                                         // embedded: bounded, read with the order
    { productId: ObjectId("..."), name: "Shoe", price: 50, qty: 2 },
    { productId: ObjectId("..."), name: "Sock", price: 5, qty: 5 }
  ],
  total: 125
}
§§§
- **Avoid unbounded arrays** (comments on a popular post): use a separate collection or the **bucket pattern**.
- **Extended reference pattern:** copy a few fields you display often (customer name) next to the reference.

**Aggregation pipeline: revenue per customer for paid orders**
§§§js
db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-01-01") } } },     // filter FIRST (uses an index)
  { $group: { _id: "$customerId", orders: { $sum: 1 }, revenue: { $sum: "$total" } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 },
  { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },   // join the 5 winners
  { $unwind: "$customer" },
  { $project: { _id: 0, name: "$customer.name", orders: 1, revenue: 1 } }
]);
§§§
- **Stages:** §$match§ (filter), §$group§ (aggregate), §$sort§, §$limit§, §$project§ (shape), §$unwind§ (flatten arrays), §$lookup§ (left outer join), §$facet§, §$addFields§.
- **Performance:** put §$match§ and §$sort§ early so indexes are used; project only needed fields; §$lookup§ is costly (index the foreign field); use §explain("executionStats")§.

**Other things to mention**
- **Indexes:** single, compound (order matters, as in SQL), text, TTL; every query pattern needs one.
- **Transactions:** multi-document ACID transactions exist (replica sets) but cost more than single-document atomicity, which embedding gives for free.
- **Schema validation** (JSON Schema validators) and an ODM such as **Mongoose** add structure.
- **Scaling:** replica sets for availability, **sharding** (choose the shard key carefully) for scale.

**Real-time example**
A product catalogue with different attributes per category (shoes have sizes, laptops have specs): documents embed an §attributes§ object and are read as a whole on the product page, while orders reference products by id and copy the price at purchase time.

**Common mistakes**
- Treating MongoDB like SQL with normalised collections and joins everywhere.
- Embedding unbounded arrays.
- Copying data that changes (and never updating the copies).
- Aggregations without an early §$match§ or supporting index.
- Choosing a shard key that makes hot spots.

**One-line answer:** embed what is read together and bounded, reference what is shared or unbounded, and build aggregations with an early $match.`,
          ["What is the 16 MB document limit and how does it affect modelling?", "When would you use $lookup?", "Why put $match first in a pipeline?", "How do you keep embedded copies consistent?", "Does MongoDB support ACID transactions?"], ["sql-vs-nosql", "acid-transactions-order-placement"]),
        iq("2. Querying", "sql-joins-ecommerce-example", "Explain SQL joins with an e-commerce example", "Joins combine rows from tables on a related column: INNER keeps matches, LEFT keeps all left rows, and the anti-join finds missing matches.", "EASY", ["SQL", "Joins"],
`A join combines rows from two or more tables using a related column such as customer_id. INNER JOIN returns only rows with a match on both sides, LEFT JOIN returns every row from the left table with NULLs where there is no match, and a LEFT JOIN with a WHERE ... IS NULL finds rows with no related record (customers who never ordered). Understanding which rows are kept is the whole point of the question.`,
`**The sample data (customers, orders, products)**
§§§sql
customers: (1 Asha) (2 Ravi) (3 Meera)
orders:    (10, customer 1, 100) (11, customer 1, 50) (12, customer 2, 70)      -- Meera has no orders
order_items: (order 10, product 1, qty 2) (10, 2, 5) (11, 1, 1) (12, 2, 10)
§§§

**INNER JOIN: only matching rows**
§§§sql
SELECT c.name, o.id AS order_id
FROM customers c JOIN orders o ON o.customer_id = c.id;
-- Asha 10, Asha 11, Ravi 12        (Meera is missing: no order)
§§§

**LEFT JOIN: every customer, orders if any**
§§§sql
SELECT c.name, count(o.id) AS orders
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.name;
-- Asha 2, Meera 0, Ravi 1
§§§
Counting §o.id§ (not §*§) gives 0 for Meera, because §count(column)§ ignores NULLs. The same data gave **3 rows with INNER and 4 rows with LEFT**.

**Anti-join: customers with no orders**
§§§sql
SELECT c.name
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
-- Meera
§§§
(§NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)§ is an equivalent form and is often clearer; avoid §NOT IN§ with nullable columns.)

**Joining several tables**
§§§sql
SELECT c.name, sum(oi.qty) AS items
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.name;
-- Asha 8, Ravi 10
§§§

**The join types at a glance**
| Join | Keeps | Typical use |
|---|---|---|
| **INNER JOIN** | Rows matching in both tables | Orders with their customer |
| **LEFT (OUTER) JOIN** | All left rows plus matches (NULLs otherwise) | All customers with order counts |
| **RIGHT JOIN** | All right rows plus matches | Rare; swap the tables and use LEFT |
| **FULL OUTER JOIN** | All rows from both sides | Reconciliation between two sources |
| **CROSS JOIN** | Every combination | Generating combinations (sizes x colours) |
| **SELF JOIN** | A table joined to itself | Employee to manager |
| **SEMI (EXISTS) and ANTI (NOT EXISTS)** | Left rows with or without a match, without duplicating | "Customers who have ordered" |

**Pitfalls**
- **Row multiplication:** joining orders to items repeats the order's columns once per item; summing an order-level column after a join **double counts**. Aggregate in a subquery first.
- **Filtering the right table of a LEFT JOIN in §WHERE§** turns it into an INNER JOIN; put the condition in the §ON§ clause to keep the left rows.
- **Join on indexed columns** (foreign keys need indexes in PostgreSQL; primary keys are indexed automatically).
- §SELECT *§ across joins returns duplicate column names and wastes data.

**Real-time example**
A support dashboard lists "customers with their latest order total, and those who never ordered": a LEFT JOIN from customers to a "last order" subquery, and a filter §WHERE last_order IS NULL§ for the never-ordered segment.

**In PrepHub (Prisma)**
Joins are written as relations (§include§ / §select§); Prisma issues the JOIN or batched queries, which is why you still need to understand the SQL (and N+1).

**Common mistakes**
- Using INNER JOIN and losing rows that have no match.
- Double counting after joining one-to-many tables.
- Missing join conditions (accidental CROSS JOIN, a huge result).
- Using §NOT IN§ with NULLs.

**One-line answer:** INNER keeps matches, LEFT keeps all left rows, LEFT plus IS NULL finds missing relations, and beware duplicated rows from one-to-many joins.`,
          ["What is the difference between INNER and LEFT JOIN?", "How do you find customers with no orders?", "Why does a WHERE on the right table break a LEFT JOIN?", "How can a join double-count totals?", "When would you use EXISTS instead of a join?"], ["common-sql-coding-questions", "n-plus-one-query-problem"]),
        iq("2. Querying", "common-sql-coding-questions", "What SQL coding questions are asked in interviews? (second highest, duplicates, top N per group, running total)", "Aggregation, subqueries, window functions and anti-joins cover most SQL interview tasks.", "MEDIUM", ["SQL", "Window functions", "Interview coding"],
`The recurring SQL tasks are: second highest salary, find and delete duplicates, top-N per group, running totals, customers with no orders, and departments with more than N employees. They test GROUP BY with HAVING, subqueries, anti-joins and window functions (ROW_NUMBER, RANK, SUM OVER), and I explain the approach and the edge cases (ties, NULLs) before writing the query.`,
`**Sample data**
§§§sql
emp(id, name, dept, salary): (1 A eng 100) (2 B eng 200) (3 C eng 200) (4 D ops 150) (5 E ops 90) (6 F hr 120)
§§§
All results below come from running the queries on PostgreSQL.

**1. Second highest salary**
§§§sql
SELECT max(salary) AS second
FROM emp
WHERE salary < (SELECT max(salary) FROM emp);                 -- 150 (distinct values; ties on top handled)
-- alternatives: ORDER BY salary DESC LIMIT 1 OFFSET 1 (after DISTINCT), or DENSE_RANK() = 2
§§§
Discuss ties and an empty second value (returns NULL).

**2. Top earner per department (top N per group)**
§§§sql
SELECT dept, name, salary FROM (
  SELECT *, row_number() OVER (PARTITION BY dept ORDER BY salary DESC, id) AS rn FROM emp
) t WHERE rn = 1;                                              -- eng B 200, hr F 120, ops D 150
§§§
Change §rn = 1§ to §rn <= 3§ for top 3.

**3. ROW_NUMBER vs RANK vs DENSE_RANK**
§§§sql
SELECT name, salary,
  rank()       OVER (ORDER BY salary DESC) AS r,
  dense_rank() OVER (ORDER BY salary DESC) AS dr
FROM emp WHERE dept = 'eng';
-- B 200 r=1 dr=1 | C 200 r=1 dr=1 | A 100 r=3 dr=2
§§§
§row_number§ never repeats; **§rank§ leaves gaps after ties** (1,1,3); **§dense_rank§ does not** (1,1,2). "Nth highest" uses §dense_rank§.

**4. Running total**
§§§sql
SELECT id, total, sum(total) OVER (ORDER BY created_at, id) AS running FROM orders;   -- 100, 170, 220
§§§

**5. Duplicates: find and delete**
§§§sql
SELECT email, count(*) FROM users GROUP BY email HAVING count(*) > 1;           -- a@x 3
DELETE FROM users WHERE id NOT IN (SELECT min(id) FROM users GROUP BY email);   -- keeps one row per email
§§§
Tested: three copies of §a@x§ became one. (For huge tables, use §ROW_NUMBER()§ in a CTE and delete rows where §rn > 1§.)

**6. Groups with more than N rows**
§§§sql
SELECT dept, count(*) FROM emp GROUP BY dept HAVING count(*) > 1;               -- eng 3, ops 2
§§§
§WHERE§ filters rows **before** grouping; §HAVING§ filters groups **after**.

**7. Rows with no match**
§§§sql
SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;   -- Meera
§§§

**More that appear often**
- **Consecutive or gaps:** §id - row_number() OVER (ORDER BY id)§ groups runs.
- **Previous row:** §lag(salary) OVER (ORDER BY id)§; **next:** §lead§.
- **Pivot with conditional aggregation:** §sum(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)§.
- **Employees earning more than their manager:** self join.
- **Median, percentiles:** §percentile_cont(0.5) WITHIN GROUP (ORDER BY salary)§.
- **Date logic:** §date_trunc('month', created_at)§, last 7 days with §created_at >= now() - interval '7 days'§.

**How to answer**
1. Restate the problem and confirm edge cases (ties, NULLs, empty groups).
2. State the approach (aggregate, subquery, window function), then write the query step by step (CTEs help readability).
3. Check with the sample data and mention an index or complexity if asked.

**Common mistakes**
- Using §WHERE§ instead of §HAVING§ on aggregates.
- §NOT IN§ with NULLs returning nothing (use §NOT EXISTS§).
- §rank§ when §dense_rank§ is needed.
- §COUNT(*)§ vs §COUNT(column)§ with LEFT JOIN.
- Forgetting a deterministic tiebreaker in §ORDER BY§.

**One-line answer:** master GROUP BY with HAVING, anti-joins and window functions; clarify ties and NULLs before writing the query.`,
          ["What is the difference between WHERE and HAVING?", "ROW_NUMBER vs RANK vs DENSE_RANK?", "How do you delete duplicate rows keeping one?", "How do you find the Nth highest salary?", "Why is NOT IN dangerous with NULLs?"], ["sql-joins-ecommerce-example", "database-indexes-when-they-hurt"]),
        iq("3. Performance and integrity", "database-indexes-when-they-hurt", "What are database indexes, and when do they hurt?", "An index is a sorted lookup structure that speeds reads at the cost of writes and space; the planner uses it only when it helps.", "MEDIUM", ["Indexes", "Performance", "PostgreSQL"],
`An index is an additional data structure (usually a B-tree) that lets the database find rows without scanning the whole table, making reads, joins and sorting much faster. It costs disk space and slows inserts, updates and deletes because every index must be maintained, and it is ignored when the query is not selective or does not match the index's columns, so I add indexes for measured query patterns and check them with EXPLAIN.`,
`**What an index does**
Like a book's index: instead of reading every page (a **sequential scan**), the database jumps to the matching entries. A **B-tree** supports equality, ranges (§<§, §>§, §BETWEEN§), sorting and prefix matches (under the right conditions).

**Measured on 200,000 rows (PostgreSQL, EXPLAIN ANALYZE)**
| Query | Plan | Time |
|---|---|---|
| §WHERE email = '...'§, **no index** | Seq Scan | **17.8 ms** |
| the same, **with an index on email** | Index Scan | **0.031 ms** |
| §WHERE email LIKE '%150000@x.com'§ (leading wildcard) | **Seq Scan** (the index cannot be used) | 22.5 ms |
| §WHERE email LIKE 'user1500%'§ (prefix) | **Seq Scan** here: a normal B-tree is not used for prefix searches unless the column uses the C collation or the index is created with §text_pattern_ops§ | 16.0 ms |
| §WHERE status = 'paid'§ (a third of all rows), index on status | Bitmap Heap Scan: little gain, because the condition is **not selective** | 14.1 ms |
| §WHERE status = 'paid' ORDER BY created_at DESC LIMIT 10§, **composite index (status, created_at DESC)** | Index Scan (already sorted, stops after 10 rows) | **0.046 ms** |

**Types of index**
- **B-tree** (default), **hash** (equality only), **GIN** (full-text, arrays, §jsonb§; PrepHub's search column), **GiST / SP-GiST** (geometric, ranges), **BRIN** (huge, naturally ordered tables).
- **Composite** (multi-column): column **order matters**. An index on §(status, created_at)§ serves queries on §status§ alone and §status§ plus §created_at§, but a query on §created_at§ alone cannot seek into it (in the test it scanned the whole index: 6.7 ms).
- **Unique** (enforces uniqueness), **partial** (§WHERE active§ only), **expression** (§lower(email)§), **covering** (§INCLUDE§ columns so an index-only scan avoids the table).

**When indexes hurt or do not help**
- **Writes:** every §INSERT§, §UPDATE§ and §DELETE§ updates every index on the table; too many indexes slow writes and bloat storage.
- **Low selectivity** columns (booleans, status with three values) on large result sets.
- **Small tables** (a sequential scan is cheaper).
- **Queries that cannot use the index:** functions on the column (§WHERE lower(email) = ...§ without an expression index), leading wildcards, implicit type casts, §OR§ across columns, wrong column order in a composite index.
- **Stale statistics or bloat:** run §ANALYZE§ (autovacuum normally does) and watch index bloat.
- **Unused indexes** cost space and write time: find them with §pg_stat_user_indexes§.

**How to work**
1. Find slow queries (§pg_stat_statements§, logs, APM).
2. Read **§EXPLAIN (ANALYZE)§**: Seq Scan vs Index Scan, estimated vs actual rows, time.
3. Add the **narrowest index that serves the query** (consider the composite order: equality columns first, then range or sort).
4. Re-run EXPLAIN, check write impact, and keep only what is used.
5. In production create indexes with **§CREATE INDEX CONCURRENTLY§** to avoid locking writes.

**Foreign keys**
PostgreSQL does **not** index foreign key columns automatically; join and delete performance depends on adding them.

**Real-time example**
The orders page "my orders, newest first" filters by §customer_id§ and sorts by §created_at§: an index on §(customer_id, created_at DESC)§ makes it constant-time per page. Adding an index on every column "just in case" slowed the checkout inserts and was removed after §pg_stat_user_indexes§ showed they were never used.

**Common mistakes**
- Indexing everything, or nothing.
- Wrong column order in composite indexes.
- Expecting an index to help with §LIKE '%text'§.
- Not looking at EXPLAIN.
- Forgetting indexes on foreign keys and on sort columns.

**One-line answer:** indexes speed selective reads and cost writes and space; design them from real queries and verify with EXPLAIN.`,
          ["Why can an index on a boolean column be useless?", "How does the column order in a composite index matter?", "Why can't LIKE '%x' use a B-tree index?", "How do you find unused indexes?", "What does CREATE INDEX CONCURRENTLY do?"], ["n-plus-one-query-problem", "sql-joins-ecommerce-example"]),
        iq("3. Performance and integrity", "acid-transactions-order-placement", "Explain ACID and write an order-placement transaction", "Atomicity, Consistency, Isolation, Durability: a transaction either fully happens or not at all, and stays correct under concurrency.", "HARD", ["ACID", "Transactions", "PostgreSQL"],
`ACID describes what a transaction guarantees: Atomicity (all steps commit or none do), Consistency (constraints hold before and after), Isolation (concurrent transactions do not see each other's half-done work) and Durability (committed data survives a crash). An order-placement transaction creates the order, inserts the items and reduces stock in one unit, using a guarded update so stock can never go negative even with concurrent buyers.`,
`**ACID**
| Letter | Guarantee | Example |
|---|---|---|
| **Atomicity** | All statements succeed or the whole transaction is rolled back | If reducing stock fails, the order row disappears too |
| **Consistency** | Data moves from one valid state to another (constraints, foreign keys, checks hold) | Stock cannot be negative (§CHECK (stock >= 0)§) |
| **Isolation** | Concurrent transactions behave as if run in some order (to the degree of the isolation level) | Two buyers of the last item cannot both succeed |
| **Durability** | Once committed, the data survives crashes (write-ahead log) | The order is still there after a restart |

**An order placement (SQL)**
§§§sql
BEGIN;
INSERT INTO orders (id, customer_id, total) VALUES (42, 1, 150);
INSERT INTO order_items (order_id, product_id, qty) VALUES (42, 1, 3);

-- guarded update: only succeeds if enough stock remains
UPDATE products SET stock = stock - 3 WHERE id = 1 AND stock >= 3;
-- check the affected row count: if it is 0, ROLLBACK and tell the user "out of stock"

COMMIT;     -- or ROLLBACK on any error
§§§
**Tested:** with 5 in stock, ordering 3 returned **placed**, ordering 3 again returned **rejected: not enough stock**, and the stock was 2. The condition §stock >= qty§ in the §UPDATE§ makes the check-and-decrement **one atomic statement**, which avoids the classic race (read stock, then write it, while another buyer does the same).

**In Node with Prisma**
§§§ts
await prisma.$transaction(async (tx) => {
  const updated = await tx.product.updateMany({
    where: { id: productId, stock: { gte: qty } },
    data: { stock: { decrement: qty } },
  });
  if (updated.count === 0) throw new OutOfStockError();      // throwing rolls everything back
  const order = await tx.order.create({ data: { customerId, total, items: { create: [{ productId, qty }] } } });
  return order;
});
§§§
Keep transactions **short**: no HTTP calls or slow work inside; they hold locks.

**Concurrency problems and isolation levels**
| Problem | Description |
|---|---|
| **Dirty read** | Reading uncommitted data (PostgreSQL never allows it) |
| **Non-repeatable read** | The same row read twice returns different values |
| **Phantom read** | A repeated query returns new rows |
| **Lost update** | Two writers overwrite each other (read-modify-write) |

| Isolation level | Prevents |
|---|---|
| **READ COMMITTED** (PostgreSQL default) | Dirty reads |
| **REPEATABLE READ** (snapshot) | + non-repeatable reads and phantoms (in PostgreSQL) |
| **SERIALIZABLE** | Everything: transactions behave as if one at a time (may fail with a serialization error; **retry**) |

**Tools to avoid races**
- **Guarded updates** (above), **atomic increments** (§stock = stock - 1§) instead of read then write.
- **Row locks:** §SELECT ... FOR UPDATE§ (lock the rows you will change), §SKIP LOCKED§ for job queues.
- **Optimistic concurrency:** a §version§ column (§UPDATE ... WHERE id = ? AND version = ?§).
- **Unique constraints and idempotency keys** to prevent duplicate orders on retries.
- **Advisory locks** for application-level exclusivity (PrepHub uses §pg_advisory_xact_lock§ so that two admin changes cannot remove the last user manager).
- Distributed systems across services: **saga** and outbox patterns instead of one big transaction.

**Real-time example**
Flash sale: thousands of buyers race for 100 items. The guarded update (or §FOR UPDATE§) gives exactly 100 successful orders; the others get "out of stock"; the idempotency key stops a user double-clicking from creating two orders; failed payment steps roll the order and stock back.

**Common mistakes**
- Read-then-write without a lock or guard (overselling).
- Long transactions holding locks (deadlocks, timeouts).
- Not handling deadlock and serialization errors with a retry.
- Doing external calls inside a transaction.
- Assuming an ORM call is transactional without §$transaction§.

**One-line answer:** ACID makes a transaction all-or-nothing, valid, isolated and durable; place orders in one short transaction with a guarded stock update.`,
          ["What does atomicity mean and how is it implemented?", "How do you prevent overselling under concurrency?", "What are the isolation levels and PostgreSQL's default?", "Optimistic vs pessimistic locking?", "Why should you keep transactions short?"], ["n-plus-one-query-problem", "database-indexes-when-they-hurt"]),
        iq("3. Performance and integrity", "n-plus-one-query-problem", "What is the N+1 query problem and how do you fix it?", "One query for a list plus one extra query per item; fix it with a join, eager loading or batching.", "MEDIUM", ["N+1", "Performance", "ORM"],
`The N+1 problem is running one query to fetch a list and then one additional query for each item to fetch related data, so 100 items cost 101 queries. It is usually hidden inside ORM code that lazily loads relations in a loop. The fix is to fetch the related data in one query with a join or eager loading (include in Prisma, joinedload or select_related), or in two batched queries using WHERE id IN (...).`,
`**What it looks like**
§§§ts
const customers = await prisma.customer.findMany();                  // 1 query
for (const c of customers) {
  c.orders = await prisma.order.findMany({ where: { customerId: c.id } });   // N queries (one per customer)
}
§§§
With 300 customers that is **301 queries**.

**Measured (PostgreSQL, 300 customers and 3,000 orders, local database)**
| Approach | Queries | Time |
|---|---|---|
| N+1 loop | **301** | **152 ms** |
| One §LEFT JOIN§ | **1** | **3 ms** |
| Batched §WHERE customer_id = ANY(...)§ | **2** | about 3 ms |
This was on a local database where a round trip costs a fraction of a millisecond; across a network (1 to 5 ms per query) the N+1 cost multiplies, so the gap in production is far larger.

**Fixes**
1. **Eager loading with the ORM**
§§§ts
const customers = await prisma.customer.findMany({ include: { orders: true } });     // Prisma issues batched queries (or a join)
§§§
Also: Sequelize §include§, TypeORM §relations§ / §leftJoinAndSelect§, SQLAlchemy §joinedload§ / §selectinload§, Django §select_related§ / §prefetch_related§, Rails §includes§.
2. **A join in SQL** (one query; mind row multiplication for one-to-many).
3. **Batching with IN:** fetch parents, collect ids, fetch all children with §WHERE customer_id IN (...)§, then group in memory (two queries). This is what a **DataLoader** does automatically in GraphQL (batches and caches per request).
4. **Select only needed columns** (§select§) and **paginate** the parent list.

**How to find it**
- **Query logs:** enable Prisma §log: ["query"]§ or the ORM's debug mode and look for repeated similar statements.
- **APM and tracing** (Datadog, New Relic, OpenTelemetry) showing dozens of identical queries per request.
- **§pg_stat_statements§:** one statement with a huge call count.
- Tests that **assert the number of queries** for an endpoint.

**Related traps**
- N+1 in **GraphQL resolvers** (use DataLoader), in **React** (a component per row fetching its own data: use one list query), in **serializers** (accessing a relation on each object).
- **Over-eager loading** pulls huge nested graphs; load only what the response needs.

**Real-time example**
An orders list API returned each order with its customer name and item count. The first version looped over orders and queried customer and items for each (about 200 queries per page, slow under load). Switching to one query with a join (and an aggregate for the count) cut the endpoint to 2 queries and removed the slowness; a test now fails if the query count exceeds 3.

**Common mistakes**
- Lazy loading relations inside loops or serializers.
- Fixing it with caching instead of removing the extra queries.
- Eager loading everything everywhere (over-fetching).
- Not measuring: guessing the slow part.

**One-line answer:** one query for the list plus one per row; fetch relations together with a join, eager load or a batched IN query.`,
          ["How do you detect an N+1 problem?", "What does DataLoader do?", "Join vs batched IN query: when each?", "How do you fix N+1 in Prisma?", "Why is N+1 worse in production than on your laptop?"], ["sql-joins-ecommerce-example", "acid-transactions-order-placement"]),
      ]),
    ],
  },
];
