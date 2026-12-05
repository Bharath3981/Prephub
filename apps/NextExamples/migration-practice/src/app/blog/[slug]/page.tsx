import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/BackButton";
import { PageHeader } from "@/components/ui";
import { getPost } from "@/lib/data";
import { trackFallbackParamsAccessed } from "next/dist/server/dynamic-rendering-utils";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export const dynamicParams = true; // default is true, but we want to be explicit

export async function generateStaticParams() {
  return [{ slug: "hello-world" }, { slug: "why-migrate" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return { title: { absolute: `${post.title} | Blog` }, description: post.body };
}

export default async function BlogPost({ params }: Props) {
  // your turn:
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="card max-w-2xl">
      <PageHeader title={post.title} badge="ISR 60s">
        {post.body}
      </PageHeader>
      <BackButton />
    </article>
  );
  // a) await params to get the slug
  // b) get the post
  // c) if there is no post, call notFound()
  // d) return the <article> from the old page, using <BackButton />
}
