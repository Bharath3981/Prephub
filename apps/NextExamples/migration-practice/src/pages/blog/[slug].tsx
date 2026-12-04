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
  if (router.isFallback || !post) return <p>Loading post...</p>;

  return (
    <>
      <Head>
        <title>{`${post.title} | Blog`}</title>
        <meta name="description" content={post.body} />
      </Head>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      <button onClick={() => router.back()}>Back</button>
    </>
  );
}
