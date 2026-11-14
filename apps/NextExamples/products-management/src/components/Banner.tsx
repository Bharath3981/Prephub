import Link from "next/link";
import { Suspense } from "react";
import { AuthLinks } from "./AuthLinks";

// A simple banner with three links.
// No state and no event handlers, so this is a Server Component (the default): it sends no JavaScript to the browser.
// The styles are inline on purpose: your globals.css is empty, so Tailwind classes would have no effect yet.
export function Banner() {
  return (
    <header style={{ padding: "12px 24px", borderBottom: "1px solid #ccc", background: "#f4f4f5" }}>
      <nav style={{ display: "flex", gap: "24px" }}>
        <Link href="/">Home</Link>
        <Link href="/products">Products</Link>
        <Link href="/manage-products">Manage products</Link>
        <Link href="/footer-management">Footer management</Link>
        <Link href="/orders">Orders</Link>
        <Link href="/parallel-route">Parallel route</Link>
        <Link href="/memory-leak">Memory leak</Link>
        <span style={{ marginLeft: "auto" }}>
          <Suspense fallback={<div>Loading</div>}>
            <AuthLinks />
          </Suspense>
        </span>
      </nav>
    </header>
  );
}
