import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { PageHeader } from "@/components/ui";
import { getProduct } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

// cache(): the page and generateMetadata both need the product, but the database is asked only once per request.
const loadProduct = cache(getProduct);

export const revalidate = 300; // was: revalidate: 300 in getStaticProps

// was: getStaticPaths. fallback: "blocking" is the default here (dynamicParams = true).
export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }, { id: "3" }];
}

// was: <Head><title> in the page
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) return {};
  return { title: { absolute: `${product.name} | Shop` } };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound(); // was: return { notFound: true }

  return (
    <>
      <Link href="/products" className="link text-sm">
        ← All products
      </Link>
      <div className="card mt-3 grid gap-6 md:grid-cols-2">
        <p className="rounded-lg bg-slate-100 py-16 text-center text-8xl">{product.icon}</p>
        <div>
          <PageHeader title={product.name} badge="ISR">
            {product.description}
          </PageHeader>
          <p className="mb-4 text-3xl font-bold text-indigo-600">${product.price}</p>
          <AddToCartButton />
        </div>
      </div>
    </>
  );
}
