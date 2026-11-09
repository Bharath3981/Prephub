import { memo, useDeferredValue, useMemo, useState } from "react";
import { COUNT, search, type Product } from "./data";
import { MemoRow, Notes, SearchBox, TableBox } from "./Row";

// The whole table is its own memo component. When only the text in the input changes, `rows` is the same array as before,
// so React skips this component completely: the thousands of <MemoRow> elements are not even created in that quick render.
const ResultsTable = memo(function ResultsTable({ rows }: { rows: Product[] }) {
  return (
    <TableBox>
      <tbody>
        {rows.map((p) => (
          <MemoRow key={p.id} product={p} />
        ))}
      </tbody>
    </TableBox>
  );
});

// Version 3: version 2 plus useDeferredValue, with two things that make it work well:
//   1. useMemo keeps the search result until the DEFERRED text changes.
//   2. ResultsTable is memo, so the quick render (input only) skips it.
export function SlowTableDeferred() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query); // a copy of query that is allowed to lag behind
  const rows = search(deferredQuery); // same array until deferredQuery changes

  return (
    <div className="space-y-4">
      <Notes
        idea="The input uses the real text, so it updates at once. The table uses a deferred copy of the text: React updates the input first and renders the table afterwards, in the background. While the deferred text has not changed yet, the whole table component is skipped, so the quick render does not build any rows."
        tryIt={
          <>
            <li>
              Type <b>zz</b> (nothing matches), then press <b>Clear</b>. All {COUNT} rows have to render. The input already shows the empty text, and "updating the table..." appears while the rows are
              being built.
            </li>
            <li>Do the same in version 2: there the input freezes for a moment, because the rows are rendered before the browser can show your key press.</li>
            <li>The table is not faster. It just no longer blocks the input.</li>
          </>
        }
      />
      <SearchBox value={query} onChange={setQuery}>
        {query !== deferredQuery && <span className="text-sm text-amber-600">updating the table...</span>}
      </SearchBox>
      <p className="text-sm text-slate-500">{rows.length} products</p>
      <ResultsTable rows={rows} />
    </div>
  );
}
