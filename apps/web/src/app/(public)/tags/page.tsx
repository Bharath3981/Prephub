import type { Metadata } from "next";
import { EmptyState } from "@/components/public/entry-card";
import { TagChip } from "@/components/public/tag-chip";
import { serverFetch } from "@/lib/api/server";
import type { DeliveryTag } from "@/lib/api/types";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Tags",
  description: "Study by concept: every tag gathers entries from all topics.",
  alternates: { canonical: "/tags" },
};

export default async function TagsPage() {
  const { data } = await serverFetch<{ tags: DeliveryTag[] }>("/api/v1/delivery/tags", { tags: ["content"], query: { limit: 100 } });
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Tags</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Topics organise content into a tree; tags cut across it. Pick a concept to see everything about it, from every topic.
      </p>
      <div className="mt-8 flex flex-wrap gap-2.5">
        {data.tags.length === 0 && <EmptyState title="No tags yet" />}
        {data.tags.map((t) => (
          <TagChip key={t.slug} tag={t} count={t.entryCount} />
        ))}
      </div>
    </div>
  );
}
