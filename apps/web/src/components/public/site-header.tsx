import Link from "next/link";
import { serverFetch } from "@/lib/api/server";
import type { DeliveryCategory } from "@/lib/api/types";
import { getSiteSettings } from "@/lib/site";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccountLink } from "./account-link";
import { SearchForm } from "./search-form";
import { TopicsMenu } from "./topics-menu";

export async function SiteHeader() {
  const site = await getSiteSettings();
  const categories = await serverFetch<{ categories: DeliveryCategory[] }>("/api/v1/delivery/categories", { tags: ["content"] })
    .then((r) => r.data.categories)
    .catch(() => []);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {site["site.name"]}
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <TopicsMenu topics={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
          <Link href="/dsa" className="rounded-lg px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            DSA
          </Link>
          <Link href="/questions" className="rounded-lg px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            Questions
          </Link>
          <Link href="/tags" className="rounded-lg px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            Tags
          </Link>
          <Link href="/examples" className="rounded-lg px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            Examples
          </Link>
          <Link href="/playground" className="rounded-lg px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-foreground">
            Playground
          </Link>
        </nav>

        <div className="order-3 w-full sm:order-none sm:ml-auto sm:w-72">
          <SearchForm />
        </div>
        <ThemeToggle />
        <AccountLink />
      </div>
    </header>
  );
}
