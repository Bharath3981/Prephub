import { PageHeader } from "@/components/ui";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import { getProducts, type Product } from "@/lib/data";
import { SESSION_COOKIE } from "@/lib/session";

export const getServerSideProps: GetServerSideProps<{ products: Product[] }> = async ({ req }) => {
  if (!req.cookies[SESSION_COOKIE]) return { redirect: { destination: "/login?next=/admin", permanent: false } };
  return { props: { products: await getProducts() } };
};

// Mutations: call an API route, then refresh the page data, and revalidate the static product pages.
export default function Admin({ products }: { products: Product[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const refresh = () => router.replace(router.asPath); // runs getServerSideProps again

  async function savePrice(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    setMessage("Saving...");
    const price = Number(new FormData(event.currentTarget).get("price"));
    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ price }),
    });
    setMessage(res.ok ? "Saved" : "Could not save");
    await refresh();
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage("Adding...");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: data.get("name"), price: Number(data.get("price")) }),
    });
    setMessage(res.ok ? "Added" : "Could not add");
    if (res.ok) form.reset();
    await refresh();
  }

  return (
    <>
      <PageHeader title="Admin" badge="Mutations">Change prices and add products.</PageHeader>
      {message && <p role="status" className="mb-4 rounded-lg bg-indigo-50 px-4 py-2 text-sm text-indigo-800">{message}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card space-y-3">
          {products.map((p) => (
            <form key={p.id} onSubmit={(e) => savePrice(e, p.id)} className="flex items-center gap-2">
              <span className="w-32 text-sm font-medium">{p.icon} {p.name}</span>
              <input className="input" name="price" type="number" min="1" defaultValue={p.price} aria-label={`Price of ${p.name}`} />
              <button className="btn-secondary">Save</button>
            </form>
          ))}
        </div>
        <form onSubmit={add} className="card h-fit space-y-3">
          <h2 className="font-semibold">New product</h2>
          <input className="input" name="name" placeholder="Name" aria-label="Name" required />
          <input className="input" name="price" type="number" min="1" placeholder="Price" aria-label="Price" required />
          <button className="btn">Add product</button>
        </form>
      </div>
    </>
  );
}
