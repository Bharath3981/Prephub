# Phase 2: CRUD (create, read, update, delete)

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 1](../phase-1/README.md). Next: [phase 3](../phase-3/README.md).

**Goal:** read and change data with the statements you will use every day, and build the catalog tables.

**Why it matters:** CRUD is the heart of every web application. Upsert, `RETURNING` and safe `UPDATE`/`DELETE` come up in interviews and prevent real production accidents.

**Status:** SQL written and run; query practice questions 1 to 15 done. Interview questions open.

**Tables built:** `sellers`, `brands`, `categories` (tree), `products`, `product_variants`, `tags`, `product_tags` (many-to-many).

## Files

`01_schema.sql` (catalog tables), `02_seed.sql` (12 products, 24 variants, tags), `03_practice.sql` (every statement form; sections 3, 4, 5 are the core).

## Must-know topics

- P2-1 `INSERT`: one row, many rows, `RETURNING`
- P2-2 **Upsert:** `INSERT ... ON CONFLICT (col) DO NOTHING` and `DO UPDATE SET ... = EXCLUDED....`
- P2-3 `SELECT`: columns, aliases, `DISTINCT`, `ORDER BY` (asc/desc, `NULL` placement), `LIMIT` / `OFFSET`
- P2-4 `UPDATE`: `SET` with expressions, `WHERE`, `RETURNING`, **`UPDATE ... FROM`** to use another table (instead of a repeated subquery)
- P2-5 `DELETE`: `WHERE`, `RETURNING`; **the danger of no `WHERE`** and how to rehearse in `BEGIN ... ROLLBACK`
- P2-6 `DELETE` vs `TRUNCATE`; soft delete vs hard delete
- P2-7 How foreign keys react to deletes in practice (`CASCADE`, `SET NULL`, `RESTRICT`)
- P2-8 Modelling: one-to-many, **many-to-many with a link table and composite primary key**, self-referencing tree (`categories.parent_id`)
- P2-9 Turn an `UPDATE` into a `SELECT` first to preview which rows change

## Know it exists (skip for now)

`INSERT ... SELECT`, `DISTINCT ON`, `FETCH FIRST ... WITH TIES`, `DEFAULT VALUES`, `TABLE` shorthand, row-value `SET (a, b) = (...)`, `MERGE`, `COPY` / `\copy`, `ON CONFLICT ON CONSTRAINT`.

## Steps

- **2.1** Draw the catalog (tables and links) and create it (`01_schema.sql`). (P2-8)
- **2.2** Insert and `RETURNING`, then upsert. (P2-1, P2-2)
- **2.3** `SELECT` basics and paging. (P2-3)
- **2.4** `UPDATE` and `UPDATE ... FROM`. (P2-4, P2-9)
- **2.5** `DELETE`, `TRUNCATE`, cascades. (P2-5, P2-6, P2-7)
- **2.6** Query practice: 15 real-world questions (done).

## Top interview questions

1. What does `RETURNING` give you, and why is it better than a second `SELECT`?
2. What is an upsert? `DO NOTHING` vs `DO UPDATE`, and what is `EXCLUDED`?
3. Why is `ON CONFLICT` safer than "select, then insert or update"?
4. How do you update one table using another table? Why is `UPDATE ... FROM` often better than `IN (subquery)`?
5. What happens if you forget the `WHERE` in an `UPDATE` or `DELETE`, and how do you protect yourself?
6. `DELETE` vs `TRUNCATE`: speed, identity reset, rollback.
7. How is a many-to-many relationship stored, and why is the link table's primary key composite?
8. How do you model a category tree in one table, and why is `parent_id` nullable?
9. What do `ON DELETE SET NULL`, `CASCADE` and `RESTRICT` do, and how did we choose among them?
10. What does `ORDER BY` do with `NULL`s, and how do you change it?

## Done when
- [ ] Practice file sections 1 to 5 run
- [ ] You can explain P2-1 to P2-9 in one sentence each
- [ ] You answered the 10 questions and I reviewed them
