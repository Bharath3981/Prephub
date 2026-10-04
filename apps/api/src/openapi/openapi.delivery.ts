import {
  DeliveryTagDetailResponseSchema,
  DeliveryTagListResponseSchema,
  GetDeliveryTagRequestSchema,
  ListDeliveryQuestionsRequestSchema,
  ListDeliveryTagsRequestSchema,
  SearchRequestSchema,
  SearchResponseSchema,
  DeliveryCategoryListResponseSchema,
  DeliveryCategoryResponseSchema,
  DeliveryEntryListResponseSchema,
  DeliveryEntryResponseSchema,
  GetDeliveryCategoryRequestSchema,
  GetDeliveryEntryRequestSchema,
  ListDeliveryEntriesRequestSchema,
} from "../dtos/dto.delivery.js";
import { commonErrors, errorResponse, okResponse, registry, validationErrors } from "./openapi.registry.js";

const base = "/api/v1/delivery";
const notFound = (what: string) =>
  errorResponse(`${what} not found, or not visible to this reader (drafts and restricted content look the same as missing)`);

const cacheNote =
  " Guests: `Cache-Control: public, max-age=60` plus an ETag (repeat requests can get 304). " +
  "With a login cookie the response is `private, no-store`.";

registry.registerPath({
  method: "get",
  path: `${base}/categories`,
  tags: ["Public"],
  summary: "List categories",
  description:
    "Published categories the reader may see: guests see PUBLIC ones, logged-in users also AUTHENTICATED ones." + cacheNote,
  responses: { 200: okResponse("Categories in display order", DeliveryCategoryListResponseSchema), ...commonErrors },
});

registry.registerPath({
  method: "get",
  path: `${base}/categories/{category}`,
  tags: ["Public"],
  summary: "One category with its sections",
  description: "Only published sections, each with its number of published entries." + cacheNote,
  request: { params: GetDeliveryCategoryRequestSchema.shape.params },
  responses: {
    200: okResponse("The category", DeliveryCategoryResponseSchema),
    404: notFound("Category"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/categories/{category}/sections/{section}/entries`,
  tags: ["Public"],
  summary: "Published entries of a section",
  description: "Paginated summaries (no body). Filter by `tag` (slug), `difficulty`, `search` (title)." + cacheNote,
  request: {
    params: ListDeliveryEntriesRequestSchema.shape.params,
    query: ListDeliveryEntriesRequestSchema.shape.query,
  },
  responses: {
    200: okResponse("A page of entries; `meta` has the pagination", DeliveryEntryListResponseSchema),
    404: notFound("Category or section"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/categories/{category}/sections/{section}/entries/{entry}`,
  tags: ["Public"],
  summary: "One entry, with sanitized HTML",
  description:
    "`bodyHtml` is the Markdown converted to HTML and sanitized, safe to render. `related` lists only " +
    "entries the reader may see." + cacheNote,
  request: { params: GetDeliveryEntryRequestSchema.shape.params },
  responses: {
    200: okResponse("The entry", DeliveryEntryResponseSchema),
    404: notFound("Entry"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/questions`,
  tags: ["Public"],
  summary: "Every interview question, across all categories",
  description:
    "Published QUESTION entries the reader may see, in category, section and entry order. " +
    "Filter by `category`, `tag`, `difficulty`, `search` (title)." + cacheNote,
  request: { query: ListDeliveryQuestionsRequestSchema.shape.query },
  responses: {
    200: okResponse("A page of questions", DeliveryEntryListResponseSchema),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/tags`,
  tags: ["Public"],
  summary: "Tags, most used first",
  description:
    "Only tags that have at least one entry the reader may see, and `entryCount` counts only those entries." + cacheNote,
  request: { query: ListDeliveryTagsRequestSchema.shape.query },
  responses: { 200: okResponse("A page of tags", DeliveryTagListResponseSchema), ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "get",
  path: `${base}/tags/{tag}`,
  tags: ["Public"],
  summary: "One tag and its entries",
  description:
    "A tag whose entries are all hidden from this reader answers 404, the same as a tag that does not exist." + cacheNote,
  request: { params: GetDeliveryTagRequestSchema.shape.params, query: GetDeliveryTagRequestSchema.shape.query },
  responses: {
    200: okResponse("The tag and a page of its entries", DeliveryTagDetailResponseSchema),
    404: notFound("Tag"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: `${base}/search`,
  tags: ["Public"],
  summary: "Search entries",
  description:
    "Full-text search (Postgres) over title, summary and body, ranked: title matches first. Words are " +
    "stemmed (\"closure\" finds \"closures\"). Supports \"quoted phrases\", `OR` and `-excluded`. " +
    "`snippet` is HTML where only `<mark>` marks a hit; everything else is escaped. Only entries the reader " +
    "may see are returned." + cacheNote,
  request: { query: SearchRequestSchema.shape.query },
  responses: { 200: okResponse("A page of ranked results", SearchResponseSchema), ...validationErrors, ...commonErrors },
});
