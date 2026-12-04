import Link from "next/link";
import { useRouter } from "next/router";
import { useCart } from "@/context/cart";

const LINKS = [
  ["/", "Home"],
  ["/about", "About"],
  ["/blog", "Blog"],
  ["/products", "Products"],
  ["/search", "Search"],
  ["/orders", "Orders"],
  ["/account", "Account"],
  ["/dashboard", "Dashboard"],
  ["/docs", "Docs"],
  ["/clock", "Clock"],
  ["/browser", "Browser"],
  ["/admin", "Admin"],
] as const;

export function Header() {
  const router = useRouter(); // used for the active link
  const { count } = useCart();

  return (
    <header className="header">
      <nav>
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className={router.pathname === href ? "active" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <span>Cart: {count}</span>
    </header>
  );
}
