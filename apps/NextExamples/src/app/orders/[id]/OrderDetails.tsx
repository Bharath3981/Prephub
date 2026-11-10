import { Label } from "@/components/Label";
import type { Order } from "@/lib/data";

// No "use client": a SERVER COMPONENT. It runs on the server, and its code is never sent to the browser.
// It cannot have state or click handlers, because nothing in the browser runs it.
export function OrderDetails({ order, builtAt }: { order: Order; builtAt: string }) {
  console.log("[server] OrderDetails rendered (this line is in the terminal, not in the browser console)");

  return (
    <section className="card card-server stack">
      <h2>
        Order details <Label kind="server" />
      </h2>
      <dl>
        <dt>Customer</dt>
        <dd>{order.customer}</dd>
        <dt>Ship to</dt>
        <dd>{order.address}</dd>
        <dt>Status</dt>
        <dd>{order.status}</dd>
        <dt>Delivery</dt>
        <dd>{order.delivery}</dd>
      </dl>
      <p className="note">
        Built on the <b>server</b> at <b>{builtAt}</b>. Reload the page: this time changes, because the server builds the page again for every visit.
      </p>
      <p className="note">This box sends no JavaScript to the browser. It is only HTML.</p>
    </section>
  );
}
