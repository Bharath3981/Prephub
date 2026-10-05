import type { Prisma } from "@prisma/client";

export type Kind = "CONCEPT" | "QUESTION" | "EXAMPLE";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface EntryDef {
  slug: string;
  title: string;
  summary: string;
  body: string;
  difficulty?: Difficulty;
  tags: string[];
  related?: string[]; // slugs of other entries in the seed files
  meta?: Prisma.InputJsonObject;
}
export interface SectionDef {
  slug: string;
  name: string;
  kind: Kind;
  description: string;
  entries: EntryDef[];
}
export interface CategoryDef {
  slug: string;
  name: string;
  description: string;
  sections: SectionDef[];
}

/** Bodies are written with § instead of a backtick, so they can live in normal template strings. */
export const md = (text: string): string => text.replaceAll("§", "`");

/** One interview question. */
export const q = (
  slug: string,
  title: string,
  summary: string,
  difficulty: Difficulty,
  tags: string[],
  body: string,
  followUps: string[] = [],
  related: string[] = [],
): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: followUps.length ? { followUps } : undefined,
});

export const questions = (description: string, entries: EntryDef[], slug = "interview-questions", name = "Interview Questions"): SectionDef => ({
  slug,
  name,
  kind: "QUESTION",
  description,
  entries,
});

/** A lesson in a learning path. `group` is the stage heading shown in the section's side panel. */
export const lesson = (group: string, slug: string, title: string, summary: string, tags: string[], body: string, minutes = 4, related: string[] = []): EntryDef => ({
  slug,
  title,
  summary,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: { readingMinutes: minutes, group },
});

/** An interview question listed under a stage heading (`group`) in the section's side panel. */
export const gq = (
  group: string,
  slug: string,
  title: string,
  summary: string,
  difficulty: Difficulty,
  tags: string[],
  body: string,
  followUps: string[] = [],
  related: string[] = [],
): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags,
  body: md(body.trim()),
  related: related.length ? related : undefined,
  meta: { group, ...(followUps.length && { followUps }) },
});
