"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api/client";
import type { TagM } from "@/lib/admin/types";

/**
 * Pick from the existing tags (a list opens when you focus the box and narrows as you type), or type
 * a new one and press Enter or comma. Arrow keys move through the list; Backspace on an empty box
 * removes the last tag.
 */
export function TagsInput({ id, value, onChange, max = 10 }: { id?: string; value: string[]; onChange: (tags: string[]) => void; max?: number }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const available = useQuery({
    queryKey: ["tags-options"],
    queryFn: async () => (await apiFetch<{ tags: TagM[] }>("/api/v1/management/tags?limit=100&sort=name")).data.tags,
    staleTime: 30_000,
  });

  const query = text.trim().toLowerCase();
  const chosen = new Set(value.map((t) => t.toLowerCase()));
  const matches = (available.data ?? []).filter((t) => !chosen.has(t.name.toLowerCase()) && t.name.toLowerCase().includes(query));
  const exact = (available.data ?? []).some((t) => t.name.toLowerCase() === query) || chosen.has(query);
  const canCreate = query !== "" && !exact;
  // Row 0 is "Create …" when the typed text is new; the existing tags follow.
  const rows: { name: string; create?: boolean; count?: number }[] = [
    ...(canCreate ? [{ name: text.trim(), create: true }] : []),
    ...matches.map((t) => ({ name: t.name, count: t.entryCount })),
  ];
  const full = value.length >= max;

  const add = (raw: string) => {
    const tag = raw.trim().replace(/,$/, "").trim();
    if (!tag || chosen.has(tag.toLowerCase()) || value.length >= max) return;
    onChange([...value, tag]);
    setText("");
    setActive(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(rows.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // Enter must not submit the whole form
      const pick = e.key === "Enter" && open ? rows[active] : undefined;
      add(pick ? pick.name : text);
    } else if (e.key === "Backspace" && text === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface p-2 focus-within:border-accent">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent-strong">
            #{tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((t) => t !== tag))} className="opacity-70 hover:opacity-100">
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          role="combobox"
          aria-expanded={open && rows.length > 0}
          aria-controls={id ? `${id}-options` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            setOpen(false);
            add(text);
          }}
          disabled={full}
          placeholder={full ? "Maximum reached" : value.length === 0 ? "Pick or type a tag…" : "Add another…"}
          className="min-w-24 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted"
        />
      </div>

      {open && !full && rows.length > 0 && (
        <ul
          id={id ? `${id}-options` : undefined}
          role="listbox"
          className="absolute left-0 right-0 z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          {rows.map((r, i) => (
            <li
              key={`${r.create ? "new:" : ""}${r.name}`}
              role="option"
              aria-selected={i === active}
              // mousedown (not click) and preventDefault: keep focus in the input so blur does not fire first
              onMouseDown={(e) => {
                e.preventDefault();
                add(r.name);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm", i === active && "bg-surface-2")}
            >
              {r.create ? (
                <span>Create <strong>“{r.name}”</strong></span>
              ) : (
                <>
                  <span>#{r.name}</span>
                  <span className="text-xs text-muted">{r.count} {r.count === 1 ? "entry" : "entries"}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {open && !full && available.data && rows.length === 0 && query === "" && <p className="mt-1 text-xs text-muted">All existing tags are already added.</p>}
    </div>
  );
}
