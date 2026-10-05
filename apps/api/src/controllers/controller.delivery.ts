import type { Request, Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  DeliveryCategoryListResponse,
  DeliveryCategoryResponse,
  DeliveryEntryListResponse,
  DeliveryEntryResponse,
  DeliveryTagDetailResponse,
  DeliveryTagListResponse,
  GetDeliveryTagRequestSchema,
  ListDeliveryQuestionsRequestSchema,
  ListDeliveryTagsRequestSchema,
  SearchRequestSchema,
  SearchResponse,
  GetDeliveryCategoryRequestSchema,
  GetDeliveryEntryRequestSchema,
  ListDeliveryCategoriesRequestSchema,
  ListDeliveryEntriesRequestSchema,
} from "../dtos/dto.delivery.js";
import {
  toDeliveryTag,
  toSearchResult,
  toDeliveryCategory,
  toDeliveryCategoryDetail,
  toDeliveryEntryDetail,
  toDeliveryEntrySummary,
} from "../mappers/mapper.delivery.js";
import type { Viewer } from "../repos/repo.delivery.js";
import * as deliveryService from "../services/service.delivery.js";
import * as settingsService from "../services/service.settings.js";
import type { GetPublicSettingsRequestSchema, PublicSettingsResponse } from "../dtos/dto.settings.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";

type Reply<T> = Response<ApiSuccess<T>>;

const viewerOf = (req: Pick<Request, "auth">): Viewer => ({ authenticated: req.auth !== undefined });

export const listCategories = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListDeliveryCategoriesRequestSchema, ApiSuccess<DeliveryCategoryListResponse>>,
    res: Reply<DeliveryCategoryListResponse>,
  ) => {
    const categories = await deliveryService.listCategories(viewerOf(req));
    res.json({ success: true, data: { categories: categories.map(toDeliveryCategory) } });
  },
);

export const getCategory = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetDeliveryCategoryRequestSchema, ApiSuccess<DeliveryCategoryResponse>>,
    res: Reply<DeliveryCategoryResponse>,
  ) => {
    const category = await deliveryService.getCategory(req.params.category, viewerOf(req));
    res.json({ success: true, data: { category: toDeliveryCategoryDetail(category) } });
  },
);

export const listEntries = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListDeliveryEntriesRequestSchema, ApiSuccess<DeliveryEntryListResponse>>,
    res: Reply<DeliveryEntryListResponse>,
  ) => {
    const { rows, total } = await deliveryService.listEntries(
      req.params.category,
      req.params.section,
      req.query,
      viewerOf(req),
    );
    const { page, limit } = req.query;
    res.json({
      success: true,
      data: { entries: rows.map(toDeliveryEntrySummary) },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  },
);

export const getEntry = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetDeliveryEntryRequestSchema, ApiSuccess<DeliveryEntryResponse>>,
    res: Reply<DeliveryEntryResponse>,
  ) => {
    const entry = await deliveryService.getEntry(
      req.params.category,
      req.params.section,
      req.params.entry,
      viewerOf(req),
    );
    res.json({ success: true, data: { entry: toDeliveryEntryDetail(entry) } });
  },
);

const pageMeta = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

export const listQuestions = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListDeliveryQuestionsRequestSchema, ApiSuccess<DeliveryEntryListResponse>>,
    res: Reply<DeliveryEntryListResponse>,
  ) => {
    const { rows, total } = await deliveryService.listQuestions(req.query, viewerOf(req));
    res.json({
      success: true,
      data: { entries: rows.map(toDeliveryEntrySummary) },
      meta: pageMeta(req.query.page, req.query.limit, total),
    });
  },
);

export const listTags = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListDeliveryTagsRequestSchema, ApiSuccess<DeliveryTagListResponse>>,
    res: Reply<DeliveryTagListResponse>,
  ) => {
    const { page, limit } = req.query;
    const { rows, total } = await deliveryService.listTags(page, limit, viewerOf(req));
    res.json({ success: true, data: { tags: rows.map(toDeliveryTag) }, meta: pageMeta(page, limit, total) });
  },
);

export const getTag = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetDeliveryTagRequestSchema, ApiSuccess<DeliveryTagDetailResponse>>,
    res: Reply<DeliveryTagDetailResponse>,
  ) => {
    const { page, limit } = req.query;
    const { tag, rows, total } = await deliveryService.getTag(req.params.tag, page, limit, viewerOf(req));
    res.json({
      success: true,
      data: { tag: toDeliveryTag(tag), entries: rows.map(toDeliveryEntrySummary) },
      meta: pageMeta(page, limit, total),
    });
  },
);

export const search = asyncHandler(
  async (
    req: ValidatedRequest<typeof SearchRequestSchema, ApiSuccess<SearchResponse>>,
    res: Reply<SearchResponse>,
  ) => {
    const { q, page, limit } = req.query;
    const { rows, total, snippets } = await deliveryService.search(q, page, limit, viewerOf(req));
    res.json({
      success: true,
      data: { results: rows.map((r) => toSearchResult(r, snippets.get(r.id) ?? "")) },
      meta: pageMeta(page, limit, total),
    });
  },
);

/** Site name, tagline, announcement banner... only the settings marked public. */
export const getSettings = asyncHandler(
  async (
    _req: ValidatedRequest<typeof GetPublicSettingsRequestSchema, ApiSuccess<PublicSettingsResponse>>,
    res: Reply<PublicSettingsResponse>,
  ) => {
    res.json({ success: true, data: { settings: await settingsService.listPublic() } });
  },
);
