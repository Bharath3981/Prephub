import { memo, useRef, type ReactNode, type UIEvent } from "react";
import { pretendWork, type Product } from "./data";

export const ROW_HEIGHT = 36;
export const VIEW_HEIGHT = 320;

// One table row. The last column counts how many times THIS row has rendered, so you can see it on the screen.
export function Row({ product }: { product: Product }) {
  const renders = useRef(0);
  renders.current += 1; // count every render of this row (a demo trick: normal components do not do this)
  pretendWork();
  return (
    <tr className="border-t border-slate-100" style={{ height: ROW_HEIGHT }}>
      <td className="px-2 text-slate-500">{product.id}</td>
      <td className="px-2">{product.name}</td>
      <td className="px-2 text-right font-mono">{renders.current}</td>
    </tr>
  );
}

// The same row, but React skips it when its props are the same as last time.
export const MemoRow = memo(Row);

// The search box with a Clear button (Clear puts all 1,000 rows back at once). `children` is for a small status text next to it.
export function SearchBox({ value, onChange, children }: { value: string; onChange: (text: string) => void; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <input className="w-64 rounded-md border px-2 py-1.5" placeholder="Search name..." aria-label="Search name" value={value} onChange={(e) => onChange(e.target.value)} />
      <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-50" onClick={() => onChange("")}>
        Clear
      </button>
      {children}
    </div>
  );
}

// The scrolling box with the table header. Each example supplies the <tbody>.
export function TableBox({ onScroll, children }: { onScroll?: (e: UIEvent<HTMLDivElement>) => void; children: ReactNode }) {
  return (
    <div className="overflow-auto rounded-md border" style={{ height: VIEW_HEIGHT }} onScroll={onScroll}>
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-100 text-left">
          <tr style={{ height: ROW_HEIGHT }}>
            <th className="px-2">ID</th>
            <th className="px-2">Name</th>
            <th className="px-2 text-right">Times this row rendered</th>
          </tr>
        </thead>
        {children}
      </table>
    </div>
  );
}

// The short text at the top of each example.
export function Notes({ idea, tryIt }: { idea: ReactNode; tryIt: ReactNode }) {
  return (
    <div className="space-y-3 text-sm text-slate-700">
      <p>{idea}</p>
      <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold">Try it</p>
        <ol className="mt-1 list-decimal space-y-0.5 pl-5">{tryIt}</ol>
        <p className="mt-2 text-slate-600">
          To measure it: React DevTools, <b>Profiler</b> tab, click record, do the step, stop. Look at the commit time and at which components rendered.
        </p>
      </div>
    </div>
  );
}
