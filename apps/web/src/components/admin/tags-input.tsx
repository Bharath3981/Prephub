"use client";

import { useState, type KeyboardEvent } from "react";

/** Type a tag and press Enter or comma to add it; Backspace on an empty box removes the last one. */
export function TagsInput({ id, value, onChange, max = 10 }: { id?: string; value: string[]; onChange: (tags: string[]) => void; max?: number }) {
  const [text, setText] = useState("");

  const add = (raw: string) => {
    const tag = raw.trim().replace(/,$/, "").trim();
    if (!tag || value.some((t) => t.toLowerCase() === tag.toLowerCase()) || value.length >= max) return;
    onChange([...value, tag]);
    setText("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // Enter must not submit the whole form
      add(text);
    } else if (e.key === "Backspace" && text === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface p-2">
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
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(text)}
        disabled={value.length >= max}
        placeholder={value.length >= max ? "Maximum reached" : value.length === 0 ? "Add a tag…" : ""}
        className="min-w-24 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-muted"
      />
    </div>
  );
}
