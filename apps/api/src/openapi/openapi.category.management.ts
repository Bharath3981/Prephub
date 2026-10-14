import {
  CategoryListResponseSchema,
  CategoryResponseSchema,
  CreateCategoryRequestSchema,
  DeleteCategoryRequestSchema,
  DeleteCategoryResponseSchema,
  GetCategoryRequestSchema,
  ListCategoriesRequestSchema,
  ReorderCategoriesRequestSchema,
  UpdateCategoryRequestSchema,
} from "../dtos/dto.category.management.js";
import {
  authErrors,
  commonErrors,
  errorResponse,
  okResponse,
  registry,
  validationErrors,
} from "./openapi.registry.js";

const base = "/api/v1/management/categories";
const security = [{ cookieAuth: [] }];
const json = <T>(schema: T) => ({ content: { "application/json": { schema } } });

const notFound = errorResponse("Category not found");
const conflict = errorResponse("Slug already exists, or the category still has sections");

registry.registerPath({
  method: "get",
  path: base,
  tags: ["Admin"],
  summary: "List categories (including drafts)",
  description: "Needs `category.view`. Paginated; filter by `status`, search name or slug.",
  security,
  request: { query: ListCategoriesRequestSchema.shape.query },
  responses: {
    200: okResponse("A page of categories; `meta` has the pagination", CategoryListResponseSchema),
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: base,
  tags: ["Admin"],
  summary: "Create a category",
  description:
    "Needs `category.create`. Slugs become top-level URLs, so reserved words (admin, api, login, ...) " +
    "are rejected. A published category needs a visibility other than DRAFT.",
  security,
  request: { body: json(CreateCategoryRequestSchema.shape.body) },
  responses: {
    201: okResponse("Created", CategoryResponseSchema),
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${base}/reorder`,
  tags: ["Admin"],
  summary: "Reorder categories",
  description: "Needs `category.edit`. Send every category id once, in the new display order.",
  security,
  request: { body: json(ReorderCategoriesRequestSchema.shape.body) },
  responses: {
    200: okResponse("All categories in the new order", CategoryListResponseSchema),
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Get one category",
  description: "Needs `category.view`.",
  security,
  request: { params: GetCategoryRequestSchema.shape.params },
  responses: {
    200: okResponse("The category", CategoryResponseSchema),
    404: notFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "patch",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Update a category",
  description: "Needs `category.edit`. Send only the fields to change (at least one).",
  security,
  request: {
    params: UpdateCategoryRequestSchema.shape.params,
    body: json(UpdateCategoryRequestSchema.shape.body),
  },
  responses: {
    200: okResponse("The updated category", CategoryResponseSchema),
    404: notFound,
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "delete",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Delete a category",
  description:
    "Needs `category.delete`. A category that still has sections is refused (409) unless " +
    "`?cascade=true`, which also deletes its sections and entries.",
  security,
  request: {
    params: DeleteCategoryRequestSchema.shape.params,
    query: DeleteCategoryRequestSchema.shape.query,
  },
  responses: {
    200: okResponse("Deleted", DeleteCategoryResponseSchema),
    404: notFound,
    409: conflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});
