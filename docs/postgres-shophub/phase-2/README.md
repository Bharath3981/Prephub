# Phase 2: CRUD (create, read, update, delete)

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 1](../phase-1/README.md). Next: [phase 3](../phase-3/README.md).

**Goal:** write every basic data statement (`INSERT`, `SELECT`, `UPDATE`, `DELETE`, upsert, `MERGE`, `COPY`) and build the catalog tables.

**Prerequisite:** phase 1 done (`shop.users`, `shop.addresses`).

**Status:** plan only. The SQL files (`01_schema.sql`, `02_seed.sql`, `03_practice.sql`, `04_lab.sql`) are written when we start this phase.

**Tables built:** `sellers`, `brands`, `categories` (self-reference), `products`, `product_variants`, `tags`, `product_tags` (composite primary key).

## The complete topic list for phase 2

### A. INSERT
- P2-1 Single row, multi-row, with and without a column list, the `DEFAULT` keyword, `DEFAULT VALUES`
- P2-2 `INSERT ... SELECT`, inserting from `VALUES`, from `generate_series`
- P2-3 `RETURNING` (one column, several, expressions)
- P2-4 `ON CONFLICT DO NOTHING`, `ON CONFLICT (cols) DO UPDATE`, `ON CONFLICT ON CONSTRAINT name`, `EXCLUDED`, `WHERE` in `DO UPDATE`
- P2-5 Inserting `JSONB`, arrays, enums, intervals
- P2-6 `COPY` and `\copy`: text and CSV, header, delimiters, `NULL` markers, server file versus client file, export a query to CSV

### B. SELECT basics
- P2-7 Select list: columns, `*` and why to avoid it, aliases, literals, expressions, `SELECT` without `FROM`
- P2-8 `DISTINCT`, `DISTINCT ON`
- P2-9 `WHERE` with comparison operators, `AND / OR / NOT` and precedence
- P2-10 `ORDER BY`: ascending, descending, several columns, expressions, position numbers, `NULLS FIRST / LAST`
- P2-11 `LIMIT`, `OFFSET`, `FETCH FIRST n ROWS ONLY`, `WITH TIES`
- P2-12 `VALUES` lists as tables, the `TABLE` shorthand, `CREATE TABLE AS`

### C. UPDATE
- P2-13 `SET` with several columns, expressions using old values, row-value form `(a, b) = (...)`
- P2-14 `UPDATE ... FROM` (update using another table), subquery in `SET`
- P2-15 `UPDATE ... RETURNING`, the danger of no `WHERE`, rehearsing with `BEGIN ... ROLLBACK`
- P2-16 Conditional updates with `CASE`

### D. DELETE
- P2-17 `DELETE ... WHERE`, `DELETE ... USING`, `DELETE ... RETURNING`
- P2-18 `TRUNCATE` (`CASCADE`, `RESTART IDENTITY`), soft delete versus hard delete
- P2-19 Foreign key effects on delete (`RESTRICT`, `CASCADE`) seen on real tables
- P2-20 Deleting duplicate rows (first look)

### E. MERGE (Postgres 15)
- P2-21 `MERGE INTO ... USING ... ON ...`, `WHEN MATCHED THEN UPDATE / DELETE`, `WHEN NOT MATCHED THEN INSERT`, `DO NOTHING`; `MERGE` versus `ON CONFLICT`

### F. Catalog design
- P2-22 Self-referencing foreign key (`categories.parent_id`)
- P2-23 Many-to-many with a link table and composite primary key (`product_tags`)
- P2-24 Composite unique `(product_id, color, size)`, unique `slug` and `sku`
- P2-25 Price rules (`NUMERIC(12,2)`, `CHECK (price >= 0)`), status as `ENUM`, optional `JSONB` attributes
- P2-26 Seller ownership of products (foreign keys across three tables)

## Step by step

- **2.1** Design walk-through of the catalog: ER sketch of 7 tables. (P2-22 to P2-26)
- **2.2** Create the tables (`01_schema.sql`). Read `\d` for each.
- **2.3** `INSERT` in every form: single, multi-row, `INSERT ... SELECT`, `DEFAULT`. (P2-1, P2-2, P2-5)
- **2.4** `RETURNING` and upsert on `sku` and on `tags.name`. (P2-3, P2-4)
- **2.5** `COPY`: export products to CSV, import a CSV of 100 products. (P2-6)
- **2.6** `SELECT` basics: aliases, `DISTINCT`, `DISTINCT ON`, `ORDER BY` with `NULLS LAST`, paging. (P2-7 to P2-12)
- **2.7** `UPDATE` in every form: price change by category, `UPDATE ... FROM`, `CASE`. (P2-13 to P2-16)
- **2.8** `DELETE`, `TRUNCATE`, soft delete, and FK effects. (P2-17 to P2-20)
- **2.9** `MERGE` a supplier price feed. (P2-21)
- **2.10** Cleanup duplicates; run the full practice file.

## Interview questions

1. What are the forms of `INSERT`, and when do you use `INSERT ... SELECT`?
2. What does `RETURNING` give you, and why is it better than a second `SELECT`?
3. `ON CONFLICT DO NOTHING` versus `DO UPDATE`: what is `EXCLUDED`?
4. `COPY` versus `\copy`: where does the file live in each?
5. `DISTINCT` versus `DISTINCT ON`: what does each return?
6. What does `ORDER BY` do with `NULL`s by default, and how do you change it?
7. `LIMIT/OFFSET` versus `FETCH FIRST ... WITH TIES`?
8. How do you update one table using values from another?
9. What happens if you forget the `WHERE` in an `UPDATE` or `DELETE`, and how do you protect yourself?
10. `DELETE` versus `TRUNCATE`: speed, triggers, identity reset, rollback?
11. What does `MERGE` do, and when would you choose it over `ON CONFLICT`?
12. How is a many-to-many relationship stored, and why is its primary key composite?
13. How do you model a category tree in one table?

## Done when
- [ ] SQL files ran with no errors, all practice queries explained
- [ ] You ticked P2-1 to P2-26
- [ ] You answered the 13 questions and I reviewed them
