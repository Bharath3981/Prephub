import { z } from "zod";

export const PreviewMarkdownRequestSchema = z.object({
  body: z.object({ markdown: z.string().max(50_000) }).strict(),
  params: z.object({}).default({}),
  query: z.object({}).default({}),
});
export type PreviewMarkdownRequest = z.infer<typeof PreviewMarkdownRequestSchema>;

export const PreviewMarkdownResponseSchema = z.object({
  html: z.string().describe("Sanitized HTML, safe to render"),
});
export type PreviewMarkdownResponse = z.infer<typeof PreviewMarkdownResponseSchema>;
