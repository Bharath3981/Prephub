import { PageHeader } from "@/components/ui";
import type { GetStaticProps, InferGetStaticPropsType } from "next";
import Link from "next/link";
import { getPosts, type Post } from "@/lib/data";

// SSG: built once at build time.
export const getStaticProps: GetStaticProps<{ posts: Post[]; builtAt: string }> = async () => ({
  props: { posts: await getPosts(), builtAt: new Date().toISOString() },
});

export default function Blog({ posts, builtAt }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <>
      <PageHeader title="Blog" badge="SSG">Built at {builtAt}</PageHeader>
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
