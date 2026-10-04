import type { MetadataRoute } from "next";
import { serverFetch } from "@/lib/api/server";
import type { DeliveryCategory, DeliveryCategoryDetail, DeliveryEntrySummary, DeliveryTag } from "@/lib/api/types";
import { env } from "@/lib/env";

export const revalidate = 3600;

/** Every public URL, so search engines can find all content. Generated from the API, not hand-written. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const abs = (path: string) => `${env.SITE_URL}${path}`;
  const urls: MetadataRoute.Sitemap = [{ url: abs("/"), changeFrequency: "daily", priority: 1 }, { url: abs("/questions") }, { url: abs("/tags") }];

  try {
    const { data } = await serverFetch<{ categories: DeliveryCategory[] }>("/api/v1/delivery/categories", { revalidate: 3600, tags: ["content"] });
    for (const c of data.categories) {
      urls.push({ url: abs(`/${c.slug}`), priority: 0.8 });
      const detail = await serverFetch<{ category: DeliveryCategoryDetail }>(`/api/v1/delivery/categories/${c.slug}`, { revalidate: 3600, tags: ["content"] });
      for (const s of detail.data.category.sections) {
        urls.push({ url: abs(`/${c.slug}/${s.slug}`), priority: 0.7 });
        for (let page = 1; ; page++) {
          const list = await serverFetch<{ entries: DeliveryEntrySummary[] }>(`/api/v1/delivery/categories/${c.slug}/sections/${s.slug}/entries`, {
            revalidate: 3600,
            tags: ["content"],
            query: { page, limit: 100 },
          });
          for (const e of list.data.entries) urls.push({ url: abs(`/${c.slug}/${s.slug}/${e.slug}`), lastModified: e.updatedAt, priority: 0.6 });
          if (!list.meta || page >= list.meta.totalPages) break;
        }
      }
    }
    const tags = await serverFetch<{ tags: DeliveryTag[] }>("/api/v1/delivery/tags", { revalidate: 3600, tags: ["content"], query: { limit: 100 } });
    for (const t of tags.data.tags) urls.push({ url: abs(`/tags/${t.slug}`), priority: 0.4 });
  } catch {
    // If the API is down, still return the static URLs rather than failing the whole sitemap.
  }
  return urls;
}
