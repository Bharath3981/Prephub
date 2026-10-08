import Link from "next/link";

const BASE = "/examples/nextjs/nested-templates";
const ITEMS: [string, string][] = [
  ["", "index"],
  ["/one", "one"],
  ["/two", "two"],
  ["/nested/a", "nested/a"],
  ["/nested/b", "nested/b"],
];

/** The same row of links on every page of this demo, so you can move between them. The current page is bold. */
export function DemoLinks({ here }: { here: string }) {
  return (
    <nav aria-label="Demo pages" className="rounded-xl border border-border bg-surface p-4">
      <p className="text-sm text-muted">Go to page:</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {ITEMS.map(([path, label]) => (
          <li key={label}>
            {BASE + path === here ? (
              <span className="rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-strong">{label}</span>
            ) : (
              <Link href={BASE + path} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
