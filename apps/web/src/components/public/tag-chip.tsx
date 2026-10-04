import Link from "next/link";
import type { TagRef } from "@/lib/api/types";

export function TagChip({ tag, count }: { tag: TagRef; count?: number }) {
  return (
    <Link
      href={`/tags/${tag.slug}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
    >
      #{tag.name}
      {count !== undefined && <span className="text-[10px] opacity-70">{count}</span>}
    </Link>
  );
}
