# Phase 3: Querying essentials

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 2](../phase-2/README.md). Next: [phase 4](../phase-4/README.md).

**Goal:** filter, search, transform and page data correctly, with a special eye on `NULL`.

**Why it matters:** these are the clauses behind every list, search box and report. The `NULL` and pagination traps are interview favourites and real bug sources.

**Status:** plan only. SQL files (a seed top-up of about 5,000 products and 2,000 users, and a practice file) are written when we start.

## Must-know topics

- P3-1 `WHERE` operators: comparison, `AND` / `OR` / `NOT` and precedence (use brackets), `IN`, `BETWEEN` (inclusive)
- P3-2 **`NULL` logic:** `IS NULL`, `IS NOT NULL`, `= NULL` never works, three-valued logic, **the `NOT IN` + `NULL` trap**
- P3-3 `LIKE` / `ILIKE` with `%` and `_`; escaping; why a leading `%` is slow (preview of phase 8)
- P3-4 `CASE`, `COALESCE`, `NULLIF`, casting (`::`)
- P3-5 Text functions you use daily: `lower`, `upper`, `trim`, `substring`, `replace`, `concat` / `||` (and `NULL` in concatenation), `length`
- P3-6 Numbers: `round`, `ceil`, `floor`; integer vs decimal division
- P3-7 Dates: `now()`, `current_date`, `date_trunc`, `extract`, `interval` arithmetic, half-open ranges (`>= start AND < end`), `AT TIME ZONE` basics
- P3-8 **Pagination:** `LIMIT` / `OFFSET` vs keyset paging, and a stable sort order (tiebreaker)
- P3-9 `generate_series` to create test data

## Know it exists (skip for now)

Regex (`~`) and regex functions, `SIMILAR TO`, `TABLESAMPLE`, `to_char` format codes, `setseed`, `GREATEST` / `LEAST`.

## Steps

- **3.1** Seed top-up with `generate_series`. (P3-9)
- **3.2** Operators and the `NULL` traps. (P3-1, P3-2)
- **3.3** `LIKE` / `ILIKE`. (P3-3)
- **3.4** `CASE`, `COALESCE`, casting. (P3-4)
- **3.5** Text, number and date function lab. (P3-5 to P3-7)
- **3.6** Offset vs keyset paging with timings. (P3-8)
- **3.7** Query practice: 10 real-world questions.

## Top interview questions

1. `NOT IN` with a `NULL` in the list: what happens and what is the safe alternative?
2. Why does `WHERE col = NULL` return nothing?
3. `BETWEEN`: inclusive or exclusive, and what bug does that cause with timestamps?
4. `LIKE` vs `ILIKE`; how do you search for a literal `%`?
5. `COALESCE` vs `NULLIF`: a use for each.
6. Why does `'a' || NULL` return `NULL`?
7. Offset paging vs keyset paging: when does offset become slow?
8. What does `5/2` return, and how do you get 2.5?

## Done when
- [ ] Seed top-up done; you can explain P3-1 to P3-9
- [ ] You answered the 8 questions and I reviewed them
