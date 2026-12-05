import { PageHeader } from "@/components/ui";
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
      <PageHeader title="Help center" badge="Catch-all route">{path.length ? path.join(" / ") : "Start here"}</PageHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/docs" className="card-link">📘 Start: orders, delivery and returns</Link>
        <Link href="/docs/guides/setup" className="card-link">🔧 Setup guide for your desk</Link>
      </div>
    </>
  );
}
