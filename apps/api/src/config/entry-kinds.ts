import { z } from "zod";

/**
 * Registry of entry kinds. Each kind has its own `meta` shape; the service looks the schema
 * up by the section's kind. Adding a kind means adding a line here (and a renderer in the web
 * app), nothing else.
 */
/** Optional heading the section's side panel files the entry under (for example "Security"). */
const group = z.string().trim().min(1).max(60).optional();

export const ENTRY_META_SCHEMAS = {
  CONCEPT: z.object({ readingMinutes: z.number().int().min(1).max(120).optional(), group }).strict(),
  QUESTION: z
    .object({ followUps: z.array(z.string().trim().min(1).max(200)).max(10).optional(), group })
    .strict(),
  EXAMPLE: z
    .object({
      scenario: z.string().trim().max(500).optional(),
      language: z.string().trim().max(30).optional(),
      group,
    })
    .strict(),
} as const;

export type EntryKindKey = keyof typeof ENTRY_META_SCHEMAS;

/** Only interview questions have a difficulty. */
export const KINDS_WITH_DIFFICULTY: ReadonlySet<string> = new Set(["QUESTION"]);
