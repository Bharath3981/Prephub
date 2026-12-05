import { PageHeader, Spinner } from "@/components/ui";
import type { GetStaticPaths, GetStaticProps } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { getPost, type Post } from "@/lib/data";

// SSG with a dynamic route, fallback: true (a loading state for pages that were not pre-built) and ISR.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [{ params: { slug: "hello-world" } }, { params: { slug: "why-migrate" } }],
  fallback: true,
});

export const getStaticProps: GetStaticProps<{ post: Post }, { slug: string }> = async ({ params }) => {
  const post = await getPost(params!.slug);
  if (!post) return { notFound: true };
  return { props: { post }, revalidate: 60 };
};

export default function BlogPost({ post }: { post?: Post }) {
  const router = useRouter();
  // fallback: true: this skeleton shows while a post that was not pre-built is being generated.
  if (router.isFallback || !post) {
    return (
      <div className="card space-y-3">
        <Spinner label="Loading post..." />
        <div className="h-8 w-1/2 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  return (
    <article className="card max-w-2xl">
      <Head>
        <title>{`${post.title} | Blog`}</title>
        <meta name="description" content={post.body} />
      </Head>
      <PageHeader title={post.title} badge="ISR 60s">{post.body}</PageHeader>
      <button className="btn-secondary" onClick={() => router.back()}>← Back</button>
    </article>
  );
}
