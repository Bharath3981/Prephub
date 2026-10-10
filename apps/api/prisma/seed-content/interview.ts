import { md, type Difficulty, type EntryDef, type SectionDef } from "./types.js";

/**
 * House format for every interview question: a two-sentence "Interview answer" you can say out loud, then a
 * "Detailed explanation" (what, why, where, how, a real-time example, common mistakes, senior notes).
 * `group` is the heading in the section's side panel. Bodies use § instead of a backtick.
 */
export const iq = (
  group: string,
  slug: string,
  title: string,
  summary: string,
  difficulty: Difficulty,
  tags: string[],
  interviewAnswer: string,
  details: string,
  followUps: string[],
  related: string[] = [],
): EntryDef => ({
  slug,
  title,
  summary,
  difficulty,
  tags,
  body: md(`**Interview answer:** ${interviewAnswer.trim()}\n\n**Detailed explanation**\n\n${details.trim()}`),
  related: related.length ? related : undefined,
  meta: { group, followUps },
});

export const interviewSection = (description: string, entries: EntryDef[]): SectionDef => ({
  slug: "interview-questions",
  name: "Interview Questions",
  kind: "QUESTION",
  description,
  entries,
});
