"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { BadgeTone, ChecklistGroup, ChecklistItem } from "@/lib/checklist";
import { cn } from "@/lib/utils";

const TONE: Record<BadgeTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  muted: "bg-surface-2 text-muted",
};
/** An item with a note, a badge or docs links gets a fuller layout. */
const rich = (item: ChecklistItem) => Boolean(item.note || item.badge || item.docs);

const read = (key: string): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return []; // storage blocked or the value is not ours: start empty
  }
};
const write = (key: string, ids: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* private mode or quota: the tick still shows, it just is not remembered */
  }
};

/**
 * Checkboxes the visitor ticks as they finish topics. There are no learner accounts, so progress is kept in
 * this browser (localStorage), under one key per section, so the overview page and each category page share
 * the same ticks. The server renders everything unticked; the saved ticks are applied after hydration, and the
 * boxes stay disabled until then so an early click cannot overwrite what was saved.
 */
export function StudyChecklist({ storageKey, groups }: { storageKey: string; groups: ChecklistGroup[] }) {
  const [done, setDone] = useState<Set<string>>(() => new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDone(new Set(read(storageKey)));
    setReady(true);
    // Another tab changed the ticks: follow it.
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) setDone(new Set(read(storageKey)));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  const ids = useMemo(() => groups.flatMap((g) => g.items.map((i) => i.id)), [groups]);
  const total = ids.length;
  // Count only ticks that still exist as items, so a removed topic cannot inflate the number.
  const finished = ids.filter((id) => done.has(id)).length;
  const percent = total === 0 ? 0 : Math.round((finished / total) * 100);

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(done);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setDone(next);
      write(storageKey, [...next]);
    },
    [done, storageKey],
  );

  const reset = () => {
    if (!window.confirm(`Clear your ${finished} finished topic${finished === 1 ? "" : "s"} on this page?`)) return;
    const next = new Set(done);
    for (const id of ids) next.delete(id); // only this page's topics; other categories keep their ticks
    setDone(next);
    write(storageKey, [...next]);
  };

  return (
    <section aria-label="Study checklist" className="mt-8 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold" aria-live="polite">
          {finished} of {total} topics finished <span className="font-normal text-muted">({percent}%)</span>
        </p>
        {finished > 0 && (
          <Button type="button" variant="secondary" size="sm" onClick={reset}>
            Reset progress
          </Button>
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Topics finished"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={finished}
        className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">Saved in this browser only. Clearing site data or switching browser starts you from zero.</p>

      {groups.map((group, g) => {
        const groupDone = group.items.filter((i) => done.has(i.id)).length;
        return (
          <div key={group.title ?? `group-${g}`} className="mt-6">
            {group.title && (
              <h2 className="mb-1 flex items-baseline justify-between gap-3 text-base font-semibold">
                {group.title}
                <span className="text-sm font-normal text-muted">
                  {groupDone}/{group.items.length}
                </span>
              </h2>
            )}
            <ul>
              {group.items.map((item) => {
                const checked = done.has(item.id);
                const boxId = `chk-${storageKey}-${item.id}`;
                return (
                  <li key={item.id} className="flex items-start gap-3 border-b border-border py-2.5 last:border-b-0">
                    <input
                      id={boxId}
                      type="checkbox"
                      checked={checked}
                      disabled={!ready}
                      onChange={() => toggle(item.id)}
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-accent disabled:cursor-wait"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <label htmlFor={boxId} className={cn("cursor-pointer", checked && "text-muted line-through")}>
                          {item.label}
                        </label>
                        {item.badge && <span className={cn("whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium", TONE[item.badge.tone])}>{item.badge.label}</span>}
                        {/* Plain items keep the short inline "Open →"; richer ones put their links on their own line below. */}
                        {item.href && !rich(item) && (
                          <Link href={item.href} className="whitespace-nowrap text-sm text-accent hover:underline">
                            Open →
                          </Link>
                        )}
                      </div>
                      {item.note && <p className="mt-0.5 text-sm text-muted">{item.note}</p>}
                      {rich(item) && (item.href || item.docs) && (
                        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                          {item.href && (
                            <Link href={item.href} className="text-accent hover:underline">
                              Open in the course →
                            </Link>
                          )}
                          {item.docs?.map((d) => (
                            <a key={d.url} href={d.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                              {d.label} ↗
                            </a>
                          ))}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
