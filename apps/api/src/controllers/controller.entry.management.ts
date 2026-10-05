import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CreateEntryRequestSchema,
  DeleteEntryRequestSchema,
  DeleteEntryResponse,
  EntryListResponse,
  EntryResponse,
  GetEntryRequestSchema,
  ListEntriesRequestSchema,
  PublishEntryRequestSchema,
  ReorderEntriesRequestSchema,
  UpdateEntryRequestSchema,
} from "../dtos/dto.entry.management.js";
import { toEntryDetail, toEntrySummary } from "../mappers/mapper.entry.js";
import * as entryService from "../services/service.entry.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

type Reply<T> = Response<ApiSuccess<T>>;

export const list = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListEntriesRequestSchema, ApiSuccess<EntryListResponse>>,
    res: Reply<EntryListResponse>,
  ) => {
    const { rows, total } = await entryService.list(req.params.sectionId, req.query);
    const { page, limit } = req.query;
    res.json({
      success: true,
      data: { entries: rows.map(toEntrySummary) },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  },
);

export const get = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetEntryRequestSchema, ApiSuccess<EntryResponse>>,
    res: Reply<EntryResponse>,
  ) => {
    res.json({ success: true, data: { entry: toEntryDetail(await entryService.get(req.params.id)) } });
  },
);

export const create = asyncHandler(
  async (
    req: ValidatedRequest<typeof CreateEntryRequestSchema, ApiSuccess<EntryResponse>>,
    res: Reply<EntryResponse>,
  ) => {
    const entry = await entryService.create(req.params.sectionId, req.body, authOf(req), requestContext(req));
    res.status(201).json({ success: true, data: { entry: toEntryDetail(entry) } });
  },
);

export const update = asyncHandler(
  async (
    req: ValidatedRequest<typeof UpdateEntryRequestSchema, ApiSuccess<EntryResponse>>,
    res: Reply<EntryResponse>,
  ) => {
    const entry = await entryService.update(req.params.id, req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { entry: toEntryDetail(entry) } });
  },
);

export const publish = asyncHandler(
  async (
    req: ValidatedRequest<typeof PublishEntryRequestSchema, ApiSuccess<EntryResponse>>,
    res: Reply<EntryResponse>,
  ) => {
    const entry = await entryService.setStatus(req.params.id, "PUBLISHED", authOf(req), requestContext(req));
    res.json({ success: true, data: { entry: toEntryDetail(entry) } });
  },
);

export const unpublish = asyncHandler(
  async (
    req: ValidatedRequest<typeof PublishEntryRequestSchema, ApiSuccess<EntryResponse>>,
    res: Reply<EntryResponse>,
  ) => {
    const entry = await entryService.setStatus(req.params.id, "DRAFT", authOf(req), requestContext(req));
    res.json({ success: true, data: { entry: toEntryDetail(entry) } });
  },
);

export const remove = asyncHandler(
  async (
    req: ValidatedRequest<typeof DeleteEntryRequestSchema, ApiSuccess<DeleteEntryResponse>>,
    res: Reply<DeleteEntryResponse>,
  ) => {
    const result = await entryService.remove(req.params.id, authOf(req), requestContext(req));
    res.json({ success: true, data: result });
  },
);

export const reorder = asyncHandler(
  async (
    req: ValidatedRequest<typeof ReorderEntriesRequestSchema, ApiSuccess<EntryListResponse>>,
    res: Reply<EntryListResponse>,
  ) => {
    await entryService.reorder(req.params.sectionId, req.body.ids, authOf(req), requestContext(req));
    const { rows } = await entryService.list(req.params.sectionId, { page: 1, limit: 100 });
    res.json({ success: true, data: { entries: rows.map(toEntrySummary) } });
  },
);
