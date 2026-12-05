import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useCart } from "@/context/cart";

const MAIN = [
  ["/products", "Shop"],
  ["/search", "Search"],
  ["/blog", "Blog"],
  ["/docs", "Help"],
  ["/orders", "Orders"],
  ["/about", "About"],
] as const;

const MORE = [
  ["/account", "Account"],
  ["/dashboard", "Dashboard"],
  ["/admin", "Admin"],
  ["/clock", "Server time"],
  ["/browser", "Your device"],
] as const;

export function Header() {
  const router = useRouter(); // used for the active link
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const item = (href: string, label: string) => {
    const active = router.pathname === href || router.pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          🛠️ DeskKit
        </Link>
        <nav className="hidden gap-1 md:flex">{MAIN.map(([href, label]) => item(href, label))}</nav>
        <span className="ml-auto rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">🛒 {count}</span>
        <button className="btn-secondary !px-3 !py-1" aria-expanded={open} onClick={() => setOpen(!open)}>
          ☰ <span className="sr-only">Menu</span>
        </button>
      </div>
      {open && (
        <div className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 pb-3">
          <span className="contents md:hidden">{MAIN.map(([href, label]) => item(href, label))}</span>
          {MORE.map(([href, label]) => item(href, label))}
        </div>
      )}
    </header>
  );
}
