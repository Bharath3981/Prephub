import {
  CreateEntryRequestSchema,
  DeleteEntryRequestSchema,
  DeleteEntryResponseSchema,
  EntryListResponseSchema,
  EntryResponseSchema,
  GetEntryRequestSchema,
  ListEntriesRequestSchema,
  PublishEntryRequestSchema,
  ReorderEntriesRequestSchema,
  UpdateEntryRequestSchema,
} from "../dtos/dto.entry.management.js";
import {
  PreviewMarkdownRequestSchema,
  PreviewMarkdownResponseSchema,
} from "../dtos/dto.markdown.management.js";
import {
  authErrors,
  commonErrors,
  errorResponse,
  okResponse,
  registry,
  validationErrors,
} from "./openapi.registry.js";

const nested = "/api/v1/management/sections/{sectionId}/entries";
const single = "/api/v1/management/entries/{id}";
const security = [{ cookieAuth: [] }];
const json = <T>(schema: T) => ({ content: { "application/json": { schema } } });

const sectionNotFound = errorResponse("Section not found");
const entryNotFound = errorResponse("Entry not found");
const slugConflict = errorResponse("Slug already used in this section");

registry.registerPath({
  method: "get",
  path: nested,
  tags: ["Admin"],
  summary: "List a section's entries (including drafts)",
  description:
    "Needs `admin.access`. Paginated summaries (no Markdown body). Filter by `status`, " +
    "`difficulty`, `tag` (slug) and `search` (title).",
  security,
  request: { params: ListEntriesRequestSchema.shape.params, query: ListEntriesRequestSchema.shape.query },
  responses: {
    200: okResponse("A page of entry summaries; `meta` has the pagination", EntryListResponseSchema),
    404: sectionNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: nested,
  tags: ["Admin"],
  summary: "Create an entry (always as a draft)",
  description:
    "Needs `entry.create`. The entry's `kind` is copied from its section. `difficulty` is only " +
    "for QUESTION entries. `meta` must match the section's kind (every kind: optional `group`, the side-panel heading; CONCEPT: `readingMinutes`; " +
    "QUESTION: `followUps`; EXAMPLE: `scenario`, `language`). Tags are created on the fly; " +
    "`relatedIds` links other entries. Publishing is a separate action.",
  security,
  request: { params: CreateEntryRequestSchema.shape.params, body: json(CreateEntryRequestSchema.shape.body) },
  responses: {
    201: okResponse("Created", EntryResponseSchema),
    404: sectionNotFound,
    409: slugConflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: `${nested}/reorder`,
  tags: ["Admin"],
  summary: "Reorder a section's entries",
  description: "Needs `entry.edit`. Send every entry id of the section once, in the new order.",
  security,
  request: { params: ReorderEntriesRequestSchema.shape.params, body: json(ReorderEntriesRequestSchema.shape.body) },
  responses: {
    200: okResponse("The first 100 entries in the new order", EntryListResponseSchema),
    404: sectionNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: single,
  tags: ["Admin"],
  summary: "Get one entry (with Markdown body and related entries)",
  description: "Needs `admin.access`.",
  security,
  request: { params: GetEntryRequestSchema.shape.params },
  responses: {
    200: okResponse("The entry", EntryResponseSchema),
    404: entryNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "patch",
  path: single,
  tags: ["Admin"],
  summary: "Update an entry",
  description:
    "Needs `entry.edit`. Send only the fields to change. `tags` and `relatedIds` replace the whole " +
    "list. Status is not changed here; use publish and unpublish.",
  security,
  request: { params: UpdateEntryRequestSchema.shape.params, body: json(UpdateEntryRequestSchema.shape.body) },
  responses: {
    200: okResponse("The updated entry", EntryResponseSchema),
    404: entryNotFound,
    409: slugConflict,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "delete",
  path: single,
  tags: ["Admin"],
  summary: "Delete an entry",
  description: "Needs `entry.delete`. Links to and from other entries are removed with it.",
  security,
  request: { params: DeleteEntryRequestSchema.shape.params },
  responses: {
    200: okResponse("Deleted", DeleteEntryResponseSchema),
    404: entryNotFound,
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});

for (const action of ["publish", "unpublish"] as const) {
  registry.registerPath({
    method: "post",
    path: `${single}/${action}`,
    tags: ["Admin"],
    summary: action === "publish" ? "Publish an entry" : "Unpublish an entry (back to draft)",
    description:
      "Needs `entry.publish`. Idempotent: repeating it is not an error. `publishedAt` keeps the date of the first publication.",
    security,
    request: { params: PublishEntryRequestSchema.shape.params },
    responses: {
      200: okResponse("The entry with its new status", EntryResponseSchema),
      404: entryNotFound,
      ...authErrors,
      ...validationErrors,
      ...commonErrors,
    },
  });
}

registry.registerPath({
  method: "post",
  path: "/api/v1/management/markdown/preview",
  tags: ["Admin"],
  summary: "Preview Markdown as sanitized HTML",
  description:
    "Needs `admin.access`. Uses the same sanitizer as the public site: scripts, iframes, event " +
    "handlers and `javascript:` links are removed.",
  security,
  request: { body: json(PreviewMarkdownRequestSchema.shape.body) },
  responses: {
    200: okResponse("Safe HTML", PreviewMarkdownResponseSchema),
    ...authErrors,
    ...validationErrors,
    ...commonErrors,
  },
});
