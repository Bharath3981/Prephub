import { PageHeader } from "@/components/ui";
import { getProducts } from "@/lib/data";
import type { Metadata } from "next";
import Link from "next/link";

export const revalidate = 30;

export const metadata: Metadata = { title: "Shop" };

export default async function Products() {
  const products = await getProducts(); // 2. get the products
  const builtAt = new Date().toISOString();
  return (
    <>
      <PageHeader title="Shop" badge="ISR 30s">
        Generated at {builtAt}
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link key={p.id} href={`/products/${p.id}`} className="card-link">
            <p className="rounded-lg bg-slate-100 py-6 text-center text-5xl">{p.icon}</p>
            <div className="mt-3 flex justify-between font-semibold">
              <span>{p.name}</span>
              <span className="text-indigo-600">${p.price}</span>
            </div>
            <p className="text-sm text-slate-600">{p.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
