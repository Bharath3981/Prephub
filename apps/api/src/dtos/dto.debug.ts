// TEMPORARY: used only to demonstrate validation in step 0.3. Removed after the step.
import { z } from "zod";
import { PaginationQuerySchema } from "./dto.pagination.js";

export const CreateDemoItemRequestSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1, "name is required").max(50),
      slug: z.string().regex(/^[a-z0-9-]+$/, "slug may only contain a-z, 0-9 and -"),
      tags: z.array(z.string()).default([]),
    })
    .strict(), // reject unknown keys (prevents mass assignment)
  params: z.object({}).default({}),
  query: PaginationQuerySchema,
});
export type CreateDemoItemRequest = z.infer<typeof CreateDemoItemRequestSchema>;

export interface DemoItemResponse {
  name: string;
  slug: string;
  tags: string[];
  page: number;
  pageType: string;
}
