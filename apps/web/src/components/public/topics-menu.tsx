"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";

/**
 * Topics dropdown. Radix handles what a bare <details> cannot: closing on outside click,
 * Escape, focus leaving, and choosing an item; plus arrow-key navigation and ARIA roles.
 * The category list is fetched by the server header and passed in, so this stays tiny.
 */
export function TopicsMenu({ topics }: { topics: { slug: string; name: string }[] }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="cursor-pointer rounded-lg px-3 py-1.5 text-muted outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-surface-2 data-[state=open]:text-foreground">
        Topics ▾
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-40 w-56 rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          {topics.length === 0 && <div className="px-3 py-2 text-sm text-muted">No topics yet</div>}
          {topics.map((t) => (
            <DropdownMenu.Item key={t.slug} asChild>
              <Link
                href={`/${t.slug}`}
                className="block cursor-pointer rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-surface-2"
              >
                {t.name}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
