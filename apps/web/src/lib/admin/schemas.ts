import { z } from "zod";

export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Use at least 2 characters")
  .max(64, "Use at most 64 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and single hyphens only");

export const categorySchema = z
  .object({
    name: z.string().trim().min(1, "Enter a name").max(80),
    slug: slugField,
    description: z.string().trim().max(500, "At most 500 characters"),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    visibility: z.enum(["PUBLIC", "AUTHENTICATED", "ROLES", "DRAFT"]),
  })
  .refine((v) => !(v.status === "PUBLISHED" && v.visibility === "DRAFT"), {
    path: ["visibility"],
    message: "A published category needs a visibility other than Draft",
  });
export type CategoryValues = z.infer<typeof categorySchema>;

export const sectionSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80),
  slug: slugField,
  description: z.string().trim().max(500, "At most 500 characters"),
  kind: z.enum(["CONCEPT", "QUESTION", "EXAMPLE"]),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});
export type SectionValues = z.infer<typeof sectionSchema>;

export const entrySchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Use at least 2 characters")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and single hyphens only"),
  summary: z.string().trim().max(300, "At most 300 characters"),
  body: z.string().min(1, "Write something").max(50_000, "At most 50,000 characters"),
  difficulty: z.enum(["", "EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string().trim().min(1).max(40)).max(10, "At most 10 tags"),
  // kind-specific extras (only the ones for the entry's kind are used)
  followUps: z.string(),
  readingMinutes: z.string().refine((v) => v === "" || (/^\d+$/.test(v) && +v >= 1 && +v <= 120), "A whole number from 1 to 120"),
  scenario: z.string().max(500),
  language: z.string().max(30),
  group: z.string().trim().max(60, "At most 60 characters"),
});
export type EntryValues = z.infer<typeof entrySchema>;

/** Moves one item up or down in a list of ids, for the reorder buttons. */
export const moveId = (ids: string[], index: number, direction: -1 | 1): string[] => {
  const target = index + direction;
  if (target < 0 || target >= ids.length) return ids;
  const next = [...ids];
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
};
