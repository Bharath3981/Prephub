import type { ReactNode } from "react";
import type { Difficulty, Kind } from "@/lib/api/types";
import { cn, titleCase } from "@/lib/utils";

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-muted border-border",
  accent: "bg-accent-soft text-accent-strong border-transparent",
  success: "bg-success-soft text-success border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
  danger: "bg-danger-soft text-danger border-transparent",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

const kindTone: Record<Kind, Tone> = { CONCEPT: "accent", QUESTION: "success", EXAMPLE: "warning" };
export const KindBadge = ({ kind }: { kind: Kind }) => <Badge tone={kindTone[kind]}>{titleCase(kind)}</Badge>;

const difficultyTone: Record<Difficulty, Tone> = { EASY: "success", MEDIUM: "warning", HARD: "danger" };
export const DifficultyBadge = ({ difficulty }: { difficulty: Difficulty }) => (
  <Badge tone={difficultyTone[difficulty]}>{titleCase(difficulty)}</Badge>
);
