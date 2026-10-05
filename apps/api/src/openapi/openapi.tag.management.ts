import {
  CreateTagRequestSchema,
  DeleteTagRequestSchema,
  DeleteTagResponseSchema,
  GetTagRequestSchema,
  ListTagsRequestSchema,
  MergeTagRequestSchema,
  MergeTagResponseSchema,
  PruneTagsResponseSchema,
  RenameTagRequestSchema,
  TagListResponseSchema,
  TagResponseSchema,
} from "../dtos/dto.tag.management.js";
import { authErrors, commonErrors, errorResponse, okResponse, registry, validationErrors } from "./openapi.registry.js";

const base = "/api/v1/management/tags";
const security = [{ cookieAuth: [] }];
const json = <T>(schema: T) => ({ content: { "application/json": { schema } } });
const notFound = errorResponse("Tag not found");
const conflict = errorResponse("A tag with this name or slug exists, or the tag is still used");

registry.registerPath({
  method: "get",
  path: base,
  tags: ["Admin"],
  summary: "List tags with how many entries use each",
  description: "Needs `admin.access`. Paginated; search name or slug, `unused=true` for tags nothing uses, `sort=usage` for most used first.",
  security,
  request: { query: ListTagsRequestSchema.shape.query },
  responses: { 200: okResponse("A page of tags", TagListResponseSchema), ...authErrors, ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "post",
  path: base,
  tags: ["Admin"],
  summary: "Create a tag",
  description: "Needs `tag.manage`. The slug is derived from the name. Tags are also created automatically when an entry uses a new name.",
  security,
  request: { body: json(CreateTagRequestSchema.shape.body) },
  responses: { 201: okResponse("Created", TagResponseSchema), 409: conflict, ...authErrors, ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "post",
  path: `${base}/prune`,
  tags: ["Admin"],
  summary: "Delete every unused tag",
  description: "Needs `tag.manage`. Removes all tags that no entry uses.",
  security,
  responses: { 200: okResponse("How many tags were deleted", PruneTagsResponseSchema), ...authErrors, ...commonErrors },
});

registry.registerPath({
  method: "get",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Get one tag",
  description: "Needs `admin.access`.",
  security,
  request: { params: GetTagRequestSchema.shape.params },
  responses: { 200: okResponse("The tag", TagResponseSchema), 404: notFound, ...authErrors, ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "patch",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Rename a tag",
  description: "Needs `tag.manage`. The slug changes with the name. If the new slug belongs to another tag, merge instead.",
  security,
  request: { params: RenameTagRequestSchema.shape.params, body: json(RenameTagRequestSchema.shape.body) },
  responses: { 200: okResponse("The renamed tag", TagResponseSchema), 404: notFound, 409: conflict, ...authErrors, ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "delete",
  path: `${base}/{id}`,
  tags: ["Admin"],
  summary: "Delete a tag",
  description: "Needs `tag.manage`. A tag still used by entries is refused (409) unless `?force=true`, which removes it from them.",
  security,
  request: { params: DeleteTagRequestSchema.shape.params, query: DeleteTagRequestSchema.shape.query },
  responses: { 200: okResponse("Deleted", DeleteTagResponseSchema), 404: notFound, 409: conflict, ...authErrors, ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "post",
  path: `${base}/{id}/merge`,
  tags: ["Admin"],
  summary: "Merge this tag into another",
  description:
    "Needs `tag.manage`. Every entry with this tag gets the target tag instead (entries that had both are fine), " +
    "then this tag is deleted. All in one transaction.",
  security,
  request: { params: MergeTagRequestSchema.shape.params, body: json(MergeTagRequestSchema.shape.body) },
  responses: { 200: okResponse("The surviving tag and how many entries moved", MergeTagResponseSchema), 404: notFound, ...authErrors, ...validationErrors, ...commonErrors },
});
