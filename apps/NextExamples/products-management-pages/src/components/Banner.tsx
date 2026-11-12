import Link from "next/link";

// The top menu. _app.tsx renders it above every page (the Pages Router has no layout.tsx; _app.tsx is the shared layout).
export function Banner() {
  return (
    <header style={{ padding: "12px 24px", borderBottom: "1px solid #ccc", background: "#f4f4f5" }}>
      <nav style={{ display: "flex", gap: "24px" }}>
        <Link href="/">Home</Link>
        <Link href="/products">Products</Link>
        <Link href="/manage-products">Manage products</Link>
        <Link href="/footer-management">Footer management</Link>
        <Link href="/orders">Orders</Link>
      </nav>
    </header>
  );
}
