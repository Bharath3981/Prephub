import { Label } from "@/components/Label";
import { getProducts } from "@/lib/data";

// A SERVER COMPONENT: async, so it can await the data. The browser receives the finished list as HTML.
export async function ServerProducts() {
  console.log("[server] ServerProducts: fetching the products on the server");
  const products = await getProducts();
  const builtAt = new Date().toLocaleTimeString();

  return (
    <section className="card card-server stack">
      <h2>
        Rendered on the server <Label kind="server" />
      </h2>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            {p.name} <small>({p.price})</small>
          </li>
        ))}
      </ul>
      <p className="note">
        Built on the server at <b>{builtAt}</b>. The data is already in the HTML.
      </p>
    </section>
  );
}
