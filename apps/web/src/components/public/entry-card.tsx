import Link from "next/link";
import { DifficultyBadge, KindBadge } from "@/components/ui/badge";
import type { DeliveryEntrySummary } from "@/lib/api/types";
import { entryPath } from "@/lib/url";
import { TagChip } from "./tag-chip";

export function EntryCard({ entry, showKind = false }: { entry: DeliveryEntrySummary; showKind?: boolean }) {
  return (
    <article className="rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {showKind && <KindBadge kind={entry.kind} />}
        {entry.difficulty && <DifficultyBadge difficulty={entry.difficulty} />}
      </div>
      <h3 className="text-lg font-semibold leading-snug">
        <Link href={entryPath(entry)} className="hover:text-accent">
          {entry.title}
        </Link>
      </h3>
      {entry.summary && <p className="mt-1.5 text-muted">{entry.summary}</p>}
      {entry.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {entry.tags.map((t) => (
            <TagChip key={t.slug} tag={t} />
          ))}
        </div>
      )}
    </article>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}
