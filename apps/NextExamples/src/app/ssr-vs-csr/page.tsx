import { connection } from "next/server";
import { ClientProducts } from "./ClientProducts";
import { ServerProducts } from "./ServerProducts";

// A SERVER COMPONENT page. It contains one server-rendered list and one browser-rendered list, so you can compare them.
export default async function SsrVsCsrPage() {
  await connection(); // build the page for every visit, not once at build time
  console.log("[server] SsrVsCsrPage started");

  return (
    <div className="stack">
      <h1>Server vs browser rendering</h1>
      <p>The same product list, built in two different places.</p>

      <div className="two-columns">
        <ServerProducts />
        <ClientProducts />
      </div>

      <div className="card stack">
        <h2>The difference</h2>
        <table className="compare">
          <thead>
            <tr>
              <th></th>
              <th>Server-side rendering (blue)</th>
              <th>Client-side rendering (green)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Who fetches the data?</td>
              <td>The server, while building the page</td>
              <td>The browser, after the page has loaded (a second request to /api/products)</td>
            </tr>
            <tr>
              <td>What is in the first HTML?</td>
              <td>The finished list</td>
              <td>Only the words "Loading products..."</td>
            </tr>
            <tr>
              <td>When does the user see the list?</td>
              <td>With the first response</td>
              <td>After the JavaScript has loaded, run, and the fetch has finished</td>
            </tr>
            <tr>
              <td>Without JavaScript?</td>
              <td>Still works</td>
              <td>Stays on "Loading..."</td>
            </tr>
            <tr>
              <td>Good for</td>
              <td>Content, SEO, a fast first screen</td>
              <td>Things that depend on the browser or change after clicks</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="card stack">
        <h2>See it yourself</h2>
        <ol>
          <li>
            <b>View page source</b> (Ctrl+U or Cmd+Option+U, not the Elements tab) and search for the name of the third product in the list (the one after the mouse). You find it in the blue list,
            and again in the script data Next.js uses for hydration. The green box has only the loading text in the HTML.
          </li>
          <li>
            <b>Network tab:</b> reload and look for the request <code>/api/products</code>. It exists only for the green list, and it is started by the browser.
          </li>
          <li>
            <b>The terminal:</b> you will see <code>[server] ServerProducts ...</code> when the page is built and <code>[server] /api/products was called by the browser</code> a moment later.
          </li>
        </ol>
      </div>
    </div>
  );
}
