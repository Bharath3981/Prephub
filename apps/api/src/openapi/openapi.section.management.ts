import {
  CreateSectionRequestSchema,
  DeleteSectionRequestSchema,
  DeleteSectionResponseSchema,
  GetSectionRequestSchema,
  ListSectionsRequestSchema,
  ReorderSectionsRequestSchema,
  SectionListResponseSchema,
  SectionResponseSchema,
  UpdateSectionRequestSchema,
} from "../dtos/dto.section.management.js";
import {
  authErrors,
  commonErrors,
  errorResponse,
  okResponse,
  registry,
  validationErrors,
} from "./openapi.registry.js";

const nested = "/api/v1/management/categories/{categoryId}/sections";
const single = "/api/v1/management/sections/{id}";
const security = [{ cookieAuth: [] }];
const json = <T>(schema: T) => ({ content: { "application/json": { schema } } });

const categoryNotFound = errorResponse("Category not found");
const sectionNotFound = errorResponse("Section not found");
const conflict = errorResponse(
  "Slug already used in this category, kind change refused while the section has entries, or it still has entries",
);

registry.registerPath({
  method: "get",
  path: nested,
  tags: ["Admin"],
  summary: "List a category's sections (including drafts)",
  description: "Needs `admin.access`. Returns every section of the category in display order.",
  security,
  request: { params: ListSectionsRequestSchema.shape.params, query: ListSectionsRequestSchema.shape.query },
  responses: {
    200: okResponse("The category's sections", SectionListResponseSchema),
    404: categoryNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: nested,
  tags: ["Admin"],
  summary: "Create a section in a category",
  description:
    "Needs `section.create`. The `kind` (CONCEPT, QUESTION or EXAMPLE) decides the layout and " +
    "cannot be changed later while the section has entries. The slug only has to be unique " +
    "inside this category.",
  security,
  request: { params: CreateSectionRequestSchema.shape.params, body: json(CreateSectionRequestSchema.shape.body) },
  responses: {
    201: okResponse("Created", SectionResponseSchema),
    404: categoryNotFound,
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${nested}/reorder`,
  tags: ["Admin"],
  summary: "Reorder a category's sections",
  description: "Needs `section.edit`. Send every section id of the category once, in the new order.",
  security,
  request: { params: ReorderSectionsRequestSchema.shape.params, body: json(ReorderSectionsRequestSchema.shape.body) },
  responses: {
    200: okResponse("The sections in the new order", SectionListResponseSchema),
    404: categoryNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: single,
  tags: ["Admin"],
  summary: "Get one section",
  description: "Needs `admin.access`.",
  security,
  request: { params: GetSectionRequestSchema.shape.params },
  responses: {
    200: okResponse("The section", SectionResponseSchema),
    404: sectionNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "patch",
  path: single,
  tags: ["Admin"],
  summary: "Update a section",
  description: "Needs `section.edit`. Send only the fields to change (at least one).",
  security,
  request: { params: UpdateSectionRequestSchema.shape.params, body: json(UpdateSectionRequestSchema.shape.body) },
  responses: {
    200: okResponse("The updated section", SectionResponseSchema),
    404: sectionNotFound,
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "delete",
  path: single,
  tags: ["Admin"],
  summary: "Delete a section",
  description:
    "Needs `section.delete`. A section that still has entries is refused (409) unless `?cascade=true`.",
  security,
  request: { params: DeleteSectionRequestSchema.shape.params, query: DeleteSectionRequestSchema.shape.query },
  responses: {
    200: okResponse("Deleted", DeleteSectionResponseSchema),
    404: sectionNotFound,
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});
