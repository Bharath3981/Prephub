import { connection } from "next/server";
import { Label } from "@/components/Label";
import { getCart, getOrder } from "@/lib/data";
import { CartPanel } from "./CartPanel";
import { OrderDetails } from "./OrderDetails";

// This file has no "use client", so the page is a SERVER COMPONENT. It is an async function: it can `await` the database directly.
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  // Do not build this page once at build time: wait for a real visitor. So the time shown below is the time of THIS request.
  await connection();

  const { id } = await params;
  console.log(`[server] 1. OrderPage started for order ${id}`);

  const [order, cart] = await Promise.all([getOrder(id), getCart()]); // runs on the server, nothing is sent to the browser for this
  console.log("[server] 2. the data came back from the (fake) database");

  const builtAt = new Date().toLocaleTimeString();
  console.log("[server] 3. returning the page. React now turns it into HTML");

  return (
    <div className="stack">
      <h1>
        Order #{order.id} <Label kind="server" />
      </h1>

      <div className="two-columns">
        <OrderDetails order={order} builtAt={builtAt} />
        {/* The cart panel is a Client Component. The server gives it the cart as its first value. */}
        <CartPanel initialLines={cart} />
      </div>

      <div className="card stack">
        <h2>What happened when you opened this page</h2>
        <ol>
          <li>
            <b>Browser to server:</b> the browser asked for <code>/orders/42</code>.
          </li>
          <li>
            <b>On the server:</b> Next.js ran <code>OrderPage</code>. It loaded the order and the cart from the database (300 ms). Look at the terminal: <code>[server] 1</code>, <code>2</code>, <code>3</code>.
          </li>
          <li>
            <b>On the server:</b> React rendered the blue box (<code>OrderDetails</code>) to plain HTML. Its code stays on the server.
          </li>
          <li>
            <b>On the server:</b> React rendered the green box (<code>CartPanel</code>) to HTML <b>too</b>, using the cart as its first value. That is why you see a finished cart before any JavaScript
            has loaded. In the terminal you will see <code>[CartPanel] function ran on the SERVER</code>.
          </li>
          <li>
            <b>Server to browser:</b> the server sent the finished HTML. The user sees the whole page now. This is <b>server-side rendering</b>.
          </li>
          <li>
            <b>In the browser:</b> the browser downloaded the JavaScript for <code>CartPanel</code> only, and <b>hydrated</b> it: it attached the click handlers and started the state. In the browser
            console you will see <code>[CartPanel] function ran in the BROWSER</code>. The box now shows the hydration time.
          </li>
          <li>
            <b>Clicking + or - or Remove:</b> handled in the browser. Only the cart re-renders. The server is not asked, and the blue box is never touched. This is <b>client-side rendering</b>.
          </li>
          <li>
            <b>Clicking Save cart:</b> the browser calls a Server Action. Next.js sends a request to the server, which runs <code>saveCart</code> and sends the result back. Watch the terminal.
          </li>
        </ol>
      </div>

      <div className="card stack">
        <h2>See it yourself</h2>
        <ol>
          <li>
            <b>The terminal</b> (where <code>yarn dev</code> runs): the <code>[server]</code> lines are the server working. Reload the page and watch them appear again.
          </li>
          <li>
            <b>View page source</b> (Ctrl+U or Cmd+Option+U, not the Elements tab). Search for the customer name from the blue box, and for the first product in the cart. Both are already in the HTML:
            the server built the content. Next.js also repeats the data in a script tag (that is what it uses to hydrate), so you may find each name twice.
          </li>
          <li>
            In the same source, find the grey note under the <b>Save cart</b> button. In the HTML it says the buttons do nothing yet. On the screen, after hydration, it shows the time instead. That is the
            same component, before and after the browser took over.
          </li>
          <li>
            <b>Turn JavaScript off</b> (DevTools, Command menu, "Disable JavaScript", then reload): the page still shows everything, but the cart buttons do nothing, because there was no hydration.
          </li>
          <li>
            <b>Network tab, Doc filter:</b> the first response is the finished HTML. Then look at the JavaScript files: only the cart code is in there, not <code>OrderDetails</code>.
          </li>
        </ol>
      </div>
    </div>
  );
}
