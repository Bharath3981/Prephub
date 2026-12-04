import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";

// Optional catch-all: matches /docs, /docs/a and /docs/a/b.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [{ params: { slug: [] } }, { params: { slug: ["guides", "setup"] } }],
  fallback: false, // anything else is a 404
});

export const getStaticProps: GetStaticProps<{ path: string[] }, { slug?: string[] }> = async ({ params }) => ({
  props: { path: params?.slug ?? [] },
});

export default function Docs({ path }: { path: string[] }) {
  return (
    <>
      <h1>Docs: {path.length ? path.join(" / ") : "start"}</h1>
      <p>
        <Link href="/docs">Start</Link> | <Link href="/docs/guides/setup">Setup guide</Link>
      </p>
    </>
  );
}
