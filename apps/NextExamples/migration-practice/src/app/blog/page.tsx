import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { getPosts } from "@/lib/data";

export const metadata: Metadata = { title: "Blog" };

export default async function Blog() {
  const posts = await getPosts();
  const builtAt = new Date().toISOString();

  return (
    <>
      <PageHeader title="Blog" badge="SSG">
        Built at {builtAt}
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="card-link">
            <p className="font-semibold">{post.title}</p>
            <p className="mt-2 text-sm text-slate-600">{post.body}</p>
            <p className="link mt-3 text-sm">Read more →</p>
          </Link>
        ))}
      </div>
    </>
  );
}
