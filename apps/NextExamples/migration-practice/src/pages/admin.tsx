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
      <h1>Admin (mutations)</h1>
      {products.map((p) => (
        <form key={p.id} onSubmit={(e) => savePrice(e, p.id)}>
          {p.name}: <input name="price" type="number" min="1" defaultValue={p.price} /> <button>Save price</button>
        </form>
      ))}
      <h2>New product</h2>
      <form onSubmit={add}>
        <input name="name" placeholder="Name" required /> <input name="price" type="number" min="1" placeholder="Price" required />{" "}
        <button>Add</button>
      </form>
      <p>{message}</p>
    </>
  );
}
