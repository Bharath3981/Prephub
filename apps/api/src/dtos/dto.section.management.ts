import { z } from "zod";

const emptyObject = z.object({}).default({});

const SlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, numbers and single hyphens");

const StatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
/** Which layout the section uses; every entry in it has the same kind. */
const KindSchema = z.enum(["CONCEPT", "QUESTION", "EXAMPLE"]);

export const SectionManagementSchema = z.object({
  id: z.string().uuid(),
  categoryId: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  kind: KindSchema,
  status: StatusSchema,
  order: z.number().int(),
  entryCount: z.number().int(),
  createdAt: z.string().describe("ISO 8601"),
  updatedAt: z.string().describe("ISO 8601"),
});
export type SectionManagementResponse = z.infer<typeof SectionManagementSchema>;

export const SectionResponseSchema = z.object({ section: SectionManagementSchema });
export type SectionResponse = z.infer<typeof SectionResponseSchema>;

export const SectionListResponseSchema = z.object({ sections: z.array(SectionManagementSchema) });
export type SectionListResponse = z.infer<typeof SectionListResponseSchema>;

const categoryParams = z.object({ categoryId: z.string().uuid() });
const idParams = z.object({ id: z.string().uuid() });

export const ListSectionsRequestSchema = z.object({
  body: emptyObject,
  params: categoryParams,
  query: z.object({ status: StatusSchema.optional() }),
});

export const GetSectionRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });

export const CreateSectionRequestSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(80),
      slug: SlugSchema,
      description: z.string().trim().max(500).nullable().optional(),
      kind: KindSchema,
      status: StatusSchema.default("DRAFT"),
    })
    .strict(),
  params: categoryParams,
  query: emptyObject,
});
export type CreateSectionRequest = z.infer<typeof CreateSectionRequestSchema>;

export const UpdateSectionRequestSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(80),
      slug: SlugSchema,
      description: z.string().trim().max(500).nullable(),
      kind: KindSchema,
      status: StatusSchema,
    })
    .partial()
    .strict()
    .refine((body) => Object.keys(body).length > 0, "send at least one field to change"),
  params: idParams,
  query: emptyObject,
});
export type UpdateSectionRequest = z.infer<typeof UpdateSectionRequestSchema>;

export const DeleteSectionRequestSchema = z.object({
  body: emptyObject,
  params: idParams,
  query: z.object({
    cascade: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true")
      .describe("Also delete the section's entries"),
  }),
});

export const DeleteSectionResponseSchema = z.object({
  id: z.string().uuid(),
  deletedEntries: z.number().int(),
});
export type DeleteSectionResponse = z.infer<typeof DeleteSectionResponseSchema>;

export const ReorderSectionsRequestSchema = z.object({
  body: z
    .object({
      ids: z
        .array(z.string().uuid())
        .min(1)
        .refine((ids) => new Set(ids).size === ids.length, "ids must be unique")
        .describe("Every section id of the category, in the new display order"),
    })
    .strict(),
  params: categoryParams,
  query: emptyObject,
});
export type ReorderSectionsRequest = z.infer<typeof ReorderSectionsRequestSchema>;
