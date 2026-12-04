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
      <h1>Blog (SSG)</h1>
      <p>Built at {builtAt}</p>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
