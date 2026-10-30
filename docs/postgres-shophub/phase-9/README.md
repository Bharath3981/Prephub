# Phase 9: Search and rich data types

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 8](../phase-8/README.md). Next: [phase 10](../phase-10/README.md).

**Goal:** build ShopHub search (substring, typo-tolerant, full-text, filters) and master `JSONB`, arrays, ranges and the indexes behind them.

**Prerequisite:** phase 8 done.

**Status:** plan only. SQL files are written when we start this phase.

**Tables built:** `search_queries` (log); new columns and indexes on `products` (`attributes JSONB`, `keywords TEXT[]`, `search_vector tsvector GENERATED`).

## The complete topic list for phase 9

### A. JSONB
- P9-1 `JSON` versus `JSONB`; storing flexible product attributes
- P9-2 Operators: `->`, `->>`, `#>`, `#>>`, `@>`, `<@`, `?`, `?|`, `?&`, `||`, `-`
- P9-3 Functions: `jsonb_build_object`, `jsonb_build_array`, `jsonb_set`, `jsonb_insert`, `jsonb_each`, `jsonb_object_keys`, `jsonb_array_elements`, `jsonb_path_query`, `to_jsonb`, `jsonb_pretty`
- P9-4 GIN on JSONB: `jsonb_ops` versus `jsonb_path_ops`; expression indexes on one key
- P9-5 When JSONB is right and when a normal column is better

### B. Arrays
- P9-6 `TEXT[]`, `ARRAY[...]`, indexing from 1, slices
- P9-7 Operators `@> <@ && ||`, `= ANY(arr)`, functions `unnest`, `array_length`, `array_append`, `array_remove`, `array_cat`, `array_position`, `array_agg`
- P9-8 GIN on arrays

### C. Ranges, enums, composite types
- P9-9 Range types: `int4range`, `numrange`, `daterange`, `tstzrange`; operators `@> && -|-`; multiranges
- P9-10 `EXCLUDE USING gist` (no overlapping validity periods), `btree_gist`
- P9-11 Enums and composite types revisited

### D. Text search
- P9-12 `LIKE` / `ILIKE` cost; why a B-tree cannot help `'%abc%'`
- P9-13 `pg_trgm`: `similarity`, `%`, `<->`, GIN / GiST trigram indexes, typo tolerance
- P9-14 Full-text search: `tsvector`, `tsquery`, `to_tsvector`, `to_tsquery`, `plainto_tsquery`, `websearch_to_tsquery`, `@@`
- P9-15 Ranking and highlighting: `ts_rank`, `ts_rank_cd`, `ts_headline`, weights `setweight` (A to D)
- P9-16 Generated `tsvector` column + GIN index; text search configurations and dictionaries (`english`, `simple`)
- P9-17 Autocomplete (prefix search `:*`), "did you mean" with trigrams, `unaccent`
- P9-18 Search with filters (category, brand, price) and ranking together; the PrepHub `searchVector` as a real example

## Step by step

- **9.1** Add `attributes JSONB`; load attributes; query with every operator. (P9-1 to P9-3)
- **9.2** Index JSONB and compare plans. (P9-4, P9-5)
- **9.3** Arrays: keywords and filters. (P9-6 to P9-8)
- **9.4** Ranges and an exclusion constraint on coupon validity. (P9-9 to P9-11)
- **9.5** `LIKE` timings, then trigram indexes. (P9-12, P9-13)
- **9.6** Full-text search with a generated column and GIN. (P9-14 to P9-16)
- **9.7** Ranking, highlighting, autocomplete, typo correction. (P9-15, P9-17)
- **9.8** The combined search query with filters and `EXPLAIN`. (P9-18)
- **9.9** Compare with PrepHub's `Entry.searchVector`.

## Interview questions

1. `JSON` versus `JSONB`?
2. `->` versus `->>`? `@>` versus `?`?
3. What can a GIN index do that a B-tree cannot?
4. `jsonb_ops` versus `jsonb_path_ops`?
5. When should JSONB be a real column instead?
6. Why is `ILIKE '%shoe%'` slow on a big table, and what are the fixes?
7. What is a trigram, and what does `pg_trgm` enable?
8. `tsvector` versus `tsquery`; what does `@@` do?
9. `to_tsquery` versus `plainto_tsquery` versus `websearch_to_tsquery`?
10. How do you rank results, and how do you weight the title above the description?
11. What does an exclusion constraint prevent that `UNIQUE` cannot?
12. How do you do prefix autocomplete with full-text search?

## Done when
- [ ] Every operator and function above tried
- [ ] You ticked P9-1 to P9-18
- [ ] You answered the 12 questions and I reviewed them
