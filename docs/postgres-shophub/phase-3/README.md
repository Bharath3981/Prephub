# Phase 3: Querying in depth

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 2](../phase-2/README.md). Next: [phase 4](../phase-4/README.md).

**Goal:** filter, search, transform and page data with every operator and the common built-in functions, on a bigger data set.

**Prerequisite:** phase 2 done (catalog tables).

**Status:** plan only. SQL files are written when we start this phase: a seed top-up (about 5,000 products, 2,000 users via `generate_series` and `random()`), a practice file, and a function lab.

**Tables built:** none. The existing tables get more rows.

## The complete topic list for phase 3

### A. Operators in `WHERE`
- P3-1 Comparison: `= <> != < > <= >=`
- P3-2 Logic: `AND / OR / NOT`, precedence, brackets
- P3-3 `IN`, `NOT IN` (the `NULL` trap), `BETWEEN` (inclusive), `ANY`, `ALL`
- P3-4 `IS NULL`, `IS NOT NULL`, `IS DISTINCT FROM`, `IS TRUE / IS FALSE / IS UNKNOWN`
- P3-5 Three-valued logic: `NULL = NULL`, `NULL AND false`, `NULL OR true`

### B. Pattern matching
- P3-6 `LIKE`, `NOT LIKE`, `ILIKE`; `%` and `_`; escaping with `\` or `ESCAPE`
- P3-7 `SIMILAR TO`
- P3-8 POSIX regex: `~ ~* !~ !~*`, anchors, classes, groups
- P3-9 Regex functions: `regexp_replace`, `regexp_match(es)`, `regexp_split_to_table`, `substring(s from pattern)`

### C. Conditional logic
- P3-10 `CASE` (searched and simple), `COALESCE`, `NULLIF`, `GREATEST`, `LEAST`
- P3-11 Casting: `::`, `CAST`, `to_char`, `to_number`, `to_date`, `to_timestamp`

### D. Text functions
- P3-12 `length char_length upper lower initcap trim ltrim rtrim btrim lpad rpad`
- P3-13 `substring left right position strpos replace translate split_part reverse repeat`
- P3-14 `concat concat_ws format ||` and `NULL` behaviour in concatenation
- P3-15 `string_to_array array_to_string md5 encode decode`

### E. Numeric functions
- P3-16 `round trunc ceil floor abs mod % power sqrt sign`
- P3-17 `random setseed`; integer versus decimal division; `NUMERIC` rounding

### F. Date and time functions
- P3-18 `now() current_date current_timestamp clock_timestamp`
- P3-19 `date_trunc extract date_part age make_date make_timestamp`
- P3-20 `interval` arithmetic, `AT TIME ZONE`, half-open ranges (`>= start AND < end`)
- P3-21 `to_char` formats for reports

### G. Generating and sampling data
- P3-22 `generate_series` for numbers and dates, `random()`-based fake data
- P3-23 `TABLESAMPLE`, `ORDER BY random() LIMIT n`

### H. Sorting and paging
- P3-24 Stable ordering with a tiebreaker, sorting by expression
- P3-25 Offset paging versus keyset paging (concept and cost)

## Step by step

- **3.1** Seed top-up with `generate_series`: users, products, variants. (P3-22)
- **3.2** Comparison, logic, `IN`, `BETWEEN`, `NULL` operators, with the `NOT IN` trap. (P3-1 to P3-5)
- **3.3** `LIKE`, `ILIKE`, escaping, then regex. (P3-6 to P3-9)
- **3.4** `CASE`, `COALESCE`, `NULLIF`, `GREATEST / LEAST`, casting. (P3-10, P3-11)
- **3.5** Text function lab: clean and format product titles and emails. (P3-12 to P3-15)
- **3.6** Numeric function lab: discounts and rounding. (P3-16, P3-17)
- **3.7** Date and time lab: signups per month, age of accounts, half-open ranges, time zones. (P3-18 to P3-21)
- **3.8** Sampling and paging: offset versus keyset, compare timings. (P3-23 to P3-25)

## Interview questions

1. `NOT IN` with a `NULL` in the list: what happens, and what is the safe alternative?
2. `BETWEEN`: inclusive or exclusive? What bug does that cause with timestamps?
3. `LIKE` versus `ILIKE` versus regex `~`: when each?
4. How do you search for a literal `%` or `_`?
5. `COALESCE` versus `NULLIF`: give a use for each.
6. Why does `'a' || NULL` return `NULL`, and how do you avoid it?
7. Integer division: what is `5/2`, and how do you get 2.5?
8. `date_trunc` versus `extract`: difference?
9. Why prefer `>= start AND < end` over `BETWEEN` for dates?
10. `now()` versus `clock_timestamp()` inside a transaction?
11. Offset paging versus keyset paging: when does offset become slow?
12. How do you pick a random row, and why is `ORDER BY random()` slow on big tables?

## Done when
- [ ] Seed top-up ran; counts match
- [ ] Every function in P3-12 to P3-21 used at least once
- [ ] You ticked P3-1 to P3-25
- [ ] You answered the 12 questions and I reviewed them
