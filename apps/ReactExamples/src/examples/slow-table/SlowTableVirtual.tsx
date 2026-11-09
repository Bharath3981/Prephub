import { useState } from "react";
import { COUNT, search } from "./data";
import { Notes, ROW_HEIGHT, Row, SearchBox, TableBox, VIEW_HEIGHT } from "./Row";

// Version 4: render only the rows you can see (this is called windowing or virtualisation).
export function SlowTableVirtual() {
  const [query, setQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);
  const rows = search(query);

  // Which rows are in view? Scroll position divided by the row height.
  const first = Math.floor(scrollTop / ROW_HEIGHT);
  const last = Math.min(rows.length, first + Math.ceil(VIEW_HEIGHT / ROW_HEIGHT) + 1);
  const visible = rows.slice(first, last);

  return (
    <div className="space-y-4">
      <Notes
        idea={`Only about 10 rows are in the DOM, not ${COUNT}. An empty spacer row above and below keeps the scroll bar the height of the whole list. When you scroll, the window moves and other rows render.`}
        tryIt={
          <>
            <li>Type a letter. Only the visible rows render, so typing is fast.</li>
            <li>Scroll the table. Rows that scroll out of view disappear and new rows appear: each scroll step renders only about 10 rows, never thousands.</li>
            <li>Open the Elements tab: about 10 rows in the table, not thousands.</li>
          </>
        }
      />
      <SearchBox value={query} onChange={setQuery} />
      <p className="text-sm text-slate-500">
        {rows.length} products, {visible.length} rows in the DOM
      </p>
      <TableBox onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
        <tbody>
          {first > 0 && (
            <tr aria-hidden style={{ height: first * ROW_HEIGHT }}>
              <td colSpan={3} />
            </tr>
          )}
          {visible.map((p) => (
            <Row key={p.id} product={p} />
          ))}
          {last < rows.length && (
            <tr aria-hidden style={{ height: (rows.length - last) * ROW_HEIGHT }}>
              <td colSpan={3} />
            </tr>
          )}
        </tbody>
      </TableBox>
    </div>
  );
}
