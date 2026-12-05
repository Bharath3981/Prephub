import { PageHeader } from "@/components/ui";
import type { GetStaticProps } from "next";
import Link from "next/link";
import { getProducts, type Product } from "@/lib/data";

interface Props {
  products: Product[];
  builtAt: string;
}

// ISR: static, regenerated at most every 30 seconds (see it with "yarn build && yarn start", not in dev).
export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { products: await getProducts(), builtAt: new Date().toISOString() },
  revalidate: 30,
});

export default function Products({ products, builtAt }: Props) {
  return (
    <>
      <PageHeader title="Shop" badge="ISR 30s">Generated at {builtAt}</PageHeader>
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
