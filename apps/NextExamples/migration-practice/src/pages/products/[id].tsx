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
        <title>{`${product.name} | Products`}</title>
      </Head>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>Price: ${product.price}</p>
      <button onClick={add}>Add to cart</button>
    </>
  );
}
