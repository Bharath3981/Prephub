import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "danger" | "accent" | "warning";

/** Classes for an icon-only control, so a <Link> can look the same as a <button>. */
export const iconButtonClass = (tone: Tone = "default", className?: string) =>
  cn(
    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    tone === "danger" && "text-danger hover:bg-danger-soft",
    tone === "warning" && "text-warning hover:bg-warning-soft",
    tone === "accent" && "text-accent hover:bg-accent-soft",
    tone === "default" && "text-muted hover:bg-surface-2 hover:text-foreground",
    className,
  );

/**
 * A button that shows only an icon. `label` is required: it becomes the tooltip and the accessible
 * name, because an icon on its own tells a screen reader nothing.
 */
export function IconButton({
  label,
  icon,
  tone = "default",
  className,
  ...props
}: { label: string; icon: ReactNode; tone?: Tone } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children">) {
  return (
    <button type="button" aria-label={label} title={props.title ?? label} className={iconButtonClass(tone, className)} {...props}>
      {icon}
    </button>
  );
}
