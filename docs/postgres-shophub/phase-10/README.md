# Phase 10: Search, JSONB, views and triggers

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 9](../phase-9/README.md). Next: [phase 11](../phase-11/README.md).

**Goal:** add the practical features a real app needs next: product search, flexible attributes, saved queries and automatic bookkeeping.

**Why it matters:** every shop has a search box and flexible product specs, and "view vs materialized view" and "triggers: good or bad?" are common design questions.

**Status:** plan only. SQL files written when we start.

**Built:** search columns and indexes on `products`; `audit_log` table; an `updated_at` trigger.

## Must-know topics

- P10-1 **`LIKE` / `ILIKE` search** and why `'%word%'` cannot use a normal index
- P10-2 **Trigram search** (`pg_trgm`) in one lesson: typo-tolerant matching with a GIN index
- P10-3 **Full-text search basics:** `tsvector`, `tsquery`, `websearch_to_tsquery`, a generated `search_vector` column with a **GIN** index, ranking (`ts_rank`)
- P10-4 **`JSONB`:** `->` vs `->>`, `@>` (contains), `?` (key exists), GIN index on a JSONB column; JSONB vs normal columns
- P10-5 **Views** (a saved query) vs **materialized views** (stored result; `REFRESH`), and when to use each
- P10-6 Functions vs procedures in one lesson; when logic belongs in the database
- P10-7 **Triggers:** `BEFORE` vs `AFTER`, row vs statement level, `NEW` / `OLD`; examples: `updated_at`, audit log
- P10-8 **Trigger pros and cons:** hidden logic, performance, hard to test, recursion

## Know it exists (skip for now)

Arrays and array operators, range types and exclusion constraints, enums beyond basics, PL/pgSQL control flow and exceptions, dynamic SQL, cursors, `LISTEN` / `NOTIFY` and the outbox pattern, event triggers, `INSTEAD OF` triggers, text-search dictionaries, `unaccent`.

## Steps

- **10.1** `LIKE` vs trigram vs full-text on 50,000 products with timings. (P10-1 to P10-3)
- **10.2** JSONB attributes: load, query, index. (P10-4)
- **10.3** A view for sellers; a materialized view for daily sales. (P10-5)
- **10.4** `updated_at` trigger and `audit_log` trigger. (P10-7, P10-8)
- **10.5** Compare with PrepHub's `Entry.searchVector`.
- **10.6** Query practice: 8 real-world questions.

## Top interview questions

1. Why is `ILIKE '%shoe%'` slow on a big table, and what are the fixes?
2. `tsvector` vs `tsquery`; what does `@@` do?
3. What can a GIN index do that a B-tree cannot?
4. `JSON` vs `JSONB`; `->` vs `->>`; when should JSONB be a real column instead?
5. View vs materialized view: differences and trade-offs.
6. How would you keep `updated_at` current, and how would you build an audit log?
7. Triggers: benefits and problems.
8. Function vs stored procedure in Postgres.

## Done when
- [ ] Search, JSONB, view and trigger exercises done
- [ ] You can explain P10-1 to P10-8
- [ ] You answered the 8 questions and I reviewed them
