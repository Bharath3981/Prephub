import Link from "next/link";

const COLUMNS = [
  { title: "Shop", links: [["/products", "All products"], ["/search", "Search"], ["/orders", "My orders"]] },
  { title: "Learn", links: [["/blog", "Blog"], ["/docs", "Help center"], ["/about", "About us"]] },
  { title: "Account", links: [["/login", "Log in"], ["/dashboard", "Dashboard"], ["/admin", "Admin"]] },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-white">🛠️ DeskKit</p>
          <p className="mt-2 text-sm">Tools for a better desk. A practice shop for learning Next.js.</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-sm font-semibold text-white">{column.title}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {column.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-slate-700 py-4 text-center text-xs">© {new Date().getFullYear()} DeskKit practice app</p>
    </footer>
  );
}
