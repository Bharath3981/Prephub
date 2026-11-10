import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Next.js examples" };

// The layout wraps every page. It is a Server Component too.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <b>Next.js examples</b>
          <Link href="/">Start here</Link>
          <Link href="/orders/42">1. Order page and cart</Link>
          <Link href="/ssr-vs-csr">2. Server vs browser rendering</Link>
        </nav>
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
