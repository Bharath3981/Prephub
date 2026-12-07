import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import Link from "next/link";

type Props = { params: Promise<{ slug?: string[] }> };

export const metadata: Metadata = { title: "Help center" };

// was: fallback: false
export const dynamicParams = false;

// was: paths in getStaticPaths
export function generateStaticParams() {
  return [{ slug: [] }, { slug: ["guides", "setup"] }];
}

export default async function Docs({ params }: Props) {
  const { slug } = await params;
  const path = slug ?? [];
  return (
    <>
      <PageHeader title="Help center" badge="Catch-all route">
        {path.length ? path.join(" / ") : "Start here"}
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/docs" className="card-link">
          📘 Start: orders, delivery and returns
        </Link>
        <Link href="/docs/guides/setup" className="card-link">
          🔧 Setup guide for your desk
        </Link>
      </div>
    </>
  );
}
