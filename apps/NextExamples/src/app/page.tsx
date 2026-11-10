import Link from "next/link";

export default function Home() {
  return (
    <div className="stack">
      <h1>Next.js examples</h1>
      <p>
        Two small pages that show <b>where your code runs</b> and <b>what the user receives</b>. Run <code>yarn dev</code> in this folder and keep the terminal visible: the server prints a line for every
        step it does.
      </p>

      <div className="grid">
        <Link href="/orders/42" className="card link-card">
          <h2>1. Order page and cart</h2>
          <p>An order page rendered on the server, with a cart panel you can click (add, remove, increase, decrease, save).</p>
        </Link>
        <Link href="/ssr-vs-csr" className="card link-card">
          <h2>2. Server vs browser rendering</h2>
          <p>The same product list built on the server and built in the browser, side by side. View the page source to see the difference.</p>
        </Link>
      </div>

      <div className="card stack">
        <h2>Words you will meet</h2>
        <ul>
          <li>
            <b>Server Component</b> (the default in Next.js): a component that runs only on the server. Its code is never sent to the browser. It can read the database directly.
          </li>
          <li>
            <b>Client Component</b> (a file that starts with <code>"use client"</code>): a component with state and click handlers. It runs in the browser, and it is also run once on the server to build the
            first HTML.
          </li>
          <li>
            <b>Server-side rendering (SSR)</b>: the server turns components into HTML and sends the HTML. The user sees the content before any JavaScript has loaded.
          </li>
          <li>
            <b>Client-side rendering (CSR)</b>: the browser receives an empty page plus JavaScript, and builds the content itself (often after fetching data).
          </li>
          <li>
            <b>Hydration</b>: the browser downloads the JavaScript of the Client Components and attaches the click handlers to the HTML that is already there.
          </li>
        </ul>
      </div>
    </div>
  );
}
