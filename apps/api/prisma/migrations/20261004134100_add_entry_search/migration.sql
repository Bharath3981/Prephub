-- Full-text search on entries.
--
-- "searchVector" is a GENERATED column: Postgres recomputes it whenever title, summary or body
-- change, so it can never be stale and no application code has to maintain it.
-- Weights: title = A (most important), summary = B, body = C. The 'english' configuration
-- lowercases, drops stop words ("the", "is") and stems words ("closures" -> "closur").

-- AlterTable
ALTER TABLE "Entry" ADD COLUMN "searchVector" tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
  setweight(to_tsvector('english', coalesce("summary", '')), 'B') ||
  setweight(to_tsvector('english', coalesce("body", '')), 'C')
) STORED;

-- CreateIndex: a GIN index makes "which entries contain this word?" fast without scanning rows.
CREATE INDEX "Entry_searchVector_idx" ON "Entry" USING GIN ("searchVector");
