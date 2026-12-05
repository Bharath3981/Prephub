import Link from "next/link";
import { PageHeader } from "@/components/ui";
import type { GetStaticPaths, GetStaticProps } from "next";
import Head from "next/head";
import { useCart } from "@/context/cart";
import { getProduct, type Product } from "@/lib/data";

// fallback: "blocking": an unbuilt id is rendered on the server on first request, with no loading state.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [{ params: { id: "1" } }, { params: { id: "2" } }, { params: { id: "3" } }],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<{ product: Product }, { id: string }> = async ({ params }) => {
  const product = await getProduct(params!.id);
  if (!product) return { notFound: true, revalidate: 10 };
  return { props: { product }, revalidate: 300 };
};

export default function ProductPage({ product }: { product: Product }) {
  const { add } = useCart();

  return (
    <>
      <Head>
        <title>{`${product.name} | Shop`}</title>
      </Head>
      <Link href="/products" className="link text-sm">← All products</Link>
      <div className="card mt-3 grid gap-6 md:grid-cols-2">
        <p className="rounded-lg bg-slate-100 py-16 text-center text-8xl">{product.icon}</p>
        <div>
          <PageHeader title={product.name} badge="ISR">{product.description}</PageHeader>
          <p className="mb-4 text-3xl font-bold text-indigo-600">${product.price}</p>
          <button className="btn" onClick={add}>Add to cart</button>
        </div>
      </div>
    </>
  );
}
