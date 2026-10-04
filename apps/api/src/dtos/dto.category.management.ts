import { z } from "zod";
import { PaginationMetaSchema, PaginationQuerySchema } from "./dto.pagination.js";

const emptyObject = z.object({}).default({});
const idParams = z.object({ id: z.string().uuid() });

const SlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, numbers and single hyphens");

const StatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
const VisibilitySchema = z.enum(["PUBLIC", "AUTHENTICATED", "ROLES", "DRAFT"]);

/** Management view of a category: includes drafts and counts. */
export const CategoryManagementSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  status: StatusSchema,
  visibility: VisibilitySchema,
  order: z.number().int(),
  sectionCount: z.number().int(),
  createdAt: z.string().describe("ISO 8601"),
  updatedAt: z.string().describe("ISO 8601"),
});
export type CategoryManagementResponse = z.infer<typeof CategoryManagementSchema>;

export const CategoryResponseSchema = z.object({ category: CategoryManagementSchema });
export type CategoryResponse = z.infer<typeof CategoryResponseSchema>;

export const CategoryListResponseSchema = z.object({
  categories: z.array(CategoryManagementSchema),
});
export type CategoryListResponse = z.infer<typeof CategoryListResponseSchema>;
export { PaginationMetaSchema };

export const ListCategoriesRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: PaginationQuerySchema.extend({
    status: StatusSchema.optional(),
    search: z.string().trim().min(1).max(100).optional().describe("Matches name or slug"),
  }),
});
export type ListCategoriesRequest = z.infer<typeof ListCategoriesRequestSchema>;

export const GetCategoryRequestSchema = z.object({
  body: emptyObject,
  params: idParams,
  query: emptyObject,
});

export const CreateCategoryRequestSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(80),
      slug: SlugSchema,
      description: z.string().trim().max(500).nullable().optional(),
      status: StatusSchema.default("DRAFT"),
      visibility: VisibilitySchema.default("DRAFT"),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type CreateCategoryRequest = z.infer<typeof CreateCategoryRequestSchema>;

export const UpdateCategoryRequestSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(80),
      slug: SlugSchema,
      description: z.string().trim().max(500).nullable(),
      status: StatusSchema,
      visibility: VisibilitySchema,
    })
    .partial() // PATCH: every field optional...
    .strict()
    .refine((body) => Object.keys(body).length > 0, "send at least one field to change"),
  params: idParams,
  query: emptyObject,
});
export type UpdateCategoryRequest = z.infer<typeof UpdateCategoryRequestSchema>;

export const DeleteCategoryRequestSchema = z.object({
  body: emptyObject,
  params: idParams,
  query: z.object({
    cascade: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true")
      .describe("Also delete the category's sections and entries"),
  }),
});
export type DeleteCategoryRequest = z.infer<typeof DeleteCategoryRequestSchema>;

export const DeleteCategoryResponseSchema = z.object({
  id: z.string().uuid(),
  deletedSections: z.number().int(),
});
export type DeleteCategoryResponse = z.infer<typeof DeleteCategoryResponseSchema>;

export const ReorderCategoriesRequestSchema = z.object({
  body: z
    .object({
      ids: z
        .array(z.string().uuid())
        .min(1)
        .refine((ids) => new Set(ids).size === ids.length, "ids must be unique")
        .describe("Category ids in the new display order"),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type ReorderCategoriesRequest = z.infer<typeof ReorderCategoriesRequestSchema>;
