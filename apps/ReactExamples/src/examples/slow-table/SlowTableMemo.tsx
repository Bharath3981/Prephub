import { useState } from "react";
import { COUNT, search } from "./data";
import { MemoRow, Notes, SearchBox, TableBox } from "./Row";

// Version 2: the only change from version 1 is MemoRow (the row wrapped in React.memo).
export function SlowTableMemo() {
  const [query, setQuery] = useState("");
  const rows = search(query);

  return (
    <div className="space-y-4">
      <Notes
        idea="The same table, but each row is wrapped in React.memo. React now skips a row when its props are the same as last time."
        tryIt={
          <>
            <li>Type a letter. The last column does not change: the rows that stay were skipped. Typing is fast.</li>
            <li>
              Type <b>zz</b> (nothing matches), then press <b>Clear</b>. All {COUNT} rows come back, and they all render, because they were not on the screen before. memo cannot skip a row
              that does not exist yet.
            </li>
          </>
        }
      />
      <SearchBox value={query} onChange={setQuery} />
      <p className="text-sm text-slate-500">{rows.length} products</p>
      <TableBox>
        <tbody>
          {rows.map((p) => (
            <MemoRow key={p.id} product={p} />
          ))}
        </tbody>
      </TableBox>
    </div>
  );
}
