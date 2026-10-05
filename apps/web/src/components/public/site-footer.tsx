import Link from "next/link";
import { getSiteSettings } from "@/lib/site";

export async function SiteFooter() {
  const site = await getSiteSettings();
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted">
        <p>
          <span className="font-medium text-foreground">{site["site.name"]}</span> · {site["site.tagline"]}
        </p>
        <p className="flex gap-4">
          {site["site.contactEmail"] && <a href={`mailto:${site["site.contactEmail"]}`}>Contact</a>}
          <Link href="/tags">Tags</Link>
          <Link href="/questions">All questions</Link>
        </p>
      </div>
    </footer>
  );
}
