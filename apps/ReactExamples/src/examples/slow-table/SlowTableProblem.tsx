import { useState } from "react";
import { COUNT, search } from "./data";
import { Notes, Row, SearchBox, TableBox } from "./Row";

// Version 1: the problem. Plain React, nothing is optimised.
export function SlowTableProblem() {
  const [query, setQuery] = useState("");
  const rows = search(query); // runs on every render

  return (
    <div className="space-y-4">
      <Notes
        idea={`${COUNT} products and a search box. Every time the text changes, React renders the page again, and every row on it, even rows that look exactly the same as before.`}
        tryIt={
          <>
            <li>Type a letter, then another. The last column of every row goes up by one: every row rendered again.</li>
            <li>Typing feels slow, because each keystroke renders most of the rows.</li>
          </>
        }
      />
      <SearchBox value={query} onChange={setQuery} />
      <p className="text-sm text-slate-500">{rows.length} products</p>
      <TableBox>
        <tbody>
          {rows.map((p) => (
            <Row key={p.id} product={p} />
          ))}
        </tbody>
      </TableBox>
    </div>
  );
}
