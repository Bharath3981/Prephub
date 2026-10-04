"use client";

import * as RadixSelect from "@radix-ui/react-select";
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { useController, useWatch, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { cn } from "@/lib/utils";

/** Radix does not allow an item with value "", so "All"/"Any" options use this stand-in internally. */
const EMPTY = "__empty__";

interface Option {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

/** Reads <option> children, so call sites keep the familiar markup. */
function readOptions(children: ReactNode): Option[] {
  const out: Option[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child) || child.type !== "option") return;
    const p = (child as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>).props;
    out.push({ value: String(p.value ?? p.children ?? ""), label: p.children, disabled: p.disabled });
  });
  return out;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode; // <option> elements
  id?: string;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/**
 * A styled dropdown (Radix Select): keyboard navigation, type-ahead, closes on outside click or
 * Escape, and a list that follows the app theme (a native <select> list cannot be styled).
 */
export function Select({ value, onChange, children, id, className, disabled, placeholder = "Select…", ...aria }: SelectProps) {
  const options = readOptions(children);
  const hasEmpty = options.some((o) => o.value === "");
  // Inside a modal <dialog> the list must be rendered inside the dialog, or it would sit behind it.
  const [container, setContainer] = useState<HTMLElement | null>(null);

  return (
    <RadixSelect.Root
      value={value === "" ? (hasEmpty ? EMPTY : "") : value}
      onValueChange={(v) => {
        // Radix's hidden form control reports "" while its options are still mounting, which would wipe
        // the form's default. A real "All"/"Any" choice arrives as EMPTY, never as "".
        if (v === "") return;
        onChange(v === EMPTY ? "" : v);
      }}
      disabled={disabled}
    >
      <RadixSelect.Trigger
        id={id}
        ref={(el) => {
          const dialog = el?.closest("dialog") ?? null;
          if (dialog !== container) setContainer(dialog);
        }}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 text-left text-sm text-foreground",
          "data-[placeholder]:text-muted disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger",
          "hover:bg-surface-2 data-[state=open]:border-accent",
          className,
        )}
      >
        <span className="truncate">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon aria-hidden className="shrink-0 text-muted">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={container}>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          className="z-50 min-w-[var(--radix-select-trigger-width)] max-w-[min(24rem,calc(100vw-1rem))] overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
        >
          <RadixSelect.Viewport className="max-h-[min(20rem,var(--radix-select-content-available-height))] overflow-y-auto p-1">
            {options.map((o) => (
              <RadixSelect.Item
                key={o.value || EMPTY}
                value={o.value === "" ? EMPTY : o.value}
                disabled={o.disabled}
                className="relative flex cursor-pointer select-none items-center rounded-lg py-2 pl-8 pr-3 text-sm outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-surface-2"
              >
                <RadixSelect.ItemIndicator className="absolute left-2.5 text-accent">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

/**
 * Select wired to react-hook-form (it is not a native input, so register() cannot be used).
 * The shown value comes from useWatch: forms in a modal are filled by reset() right after the modal
 * mounts, and useWatch picks that up reliably.
 */
export function FormSelect<T extends FieldValues>({
  control,
  name,
  ...props
}: Omit<SelectProps, "value" | "onChange"> & { control: Control<T>; name: FieldPath<T> }) {
  const { field } = useController({ control, name });
  const value = useWatch({ control, name }) as string | undefined;
  return <Select {...props} value={value ?? ""} onChange={field.onChange} />;
}
