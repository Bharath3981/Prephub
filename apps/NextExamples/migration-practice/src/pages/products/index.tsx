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
      <h1>Products (ISR, 30 seconds)</h1>
      <p>Generated at {builtAt}</p>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <Link href={`/products/${p.id}`}>{p.name}</Link> ${p.price}
          </li>
        ))}
      </ul>
    </>
  );
}
