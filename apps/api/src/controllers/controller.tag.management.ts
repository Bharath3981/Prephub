import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CreateTagRequestSchema,
  DeleteTagRequestSchema,
  DeleteTagResponse,
  GetTagRequestSchema,
  ListTagsRequestSchema,
  MergeTagRequestSchema,
  MergeTagResponse,
  PruneTagsRequestSchema,
  PruneTagsResponse,
  RenameTagRequestSchema,
  TagListResponse,
  TagResponse,
} from "../dtos/dto.tag.management.js";
import { toTagManagement } from "../mappers/mapper.tag.js";
import * as tagService from "../services/service.tag.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

type Reply<T> = Response<ApiSuccess<T>>;

export const list = asyncHandler(
  async (req: ValidatedRequest<typeof ListTagsRequestSchema, ApiSuccess<TagListResponse>>, res: Reply<TagListResponse>) => {
    const { rows, total } = await tagService.list(req.query);
    const { page, limit } = req.query;
    res.json({
      success: true,
      data: { tags: rows.map(toTagManagement) },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  },
);

export const get = asyncHandler(
  async (req: ValidatedRequest<typeof GetTagRequestSchema, ApiSuccess<TagResponse>>, res: Reply<TagResponse>) => {
    res.json({ success: true, data: { tag: toTagManagement(await tagService.get(req.params.id)) } });
  },
);

export const create = asyncHandler(
  async (req: ValidatedRequest<typeof CreateTagRequestSchema, ApiSuccess<TagResponse>>, res: Reply<TagResponse>) => {
    const tag = await tagService.create(req.body.name, authOf(req), requestContext(req));
    res.status(201).json({ success: true, data: { tag: toTagManagement(tag) } });
  },
);

export const rename = asyncHandler(
  async (req: ValidatedRequest<typeof RenameTagRequestSchema, ApiSuccess<TagResponse>>, res: Reply<TagResponse>) => {
    const tag = await tagService.rename(req.params.id, req.body.name, authOf(req), requestContext(req));
    res.json({ success: true, data: { tag: toTagManagement(tag) } });
  },
);

export const remove = asyncHandler(
  async (req: ValidatedRequest<typeof DeleteTagRequestSchema, ApiSuccess<DeleteTagResponse>>, res: Reply<DeleteTagResponse>) => {
    const result = await tagService.remove(req.params.id, { force: req.query.force }, authOf(req), requestContext(req));
    res.json({ success: true, data: result });
  },
);

export const merge = asyncHandler(
  async (req: ValidatedRequest<typeof MergeTagRequestSchema, ApiSuccess<MergeTagResponse>>, res: Reply<MergeTagResponse>) => {
    const { tag, movedEntries } = await tagService.merge(req.params.id, req.body.intoId, authOf(req), requestContext(req));
    res.json({ success: true, data: { tag: toTagManagement(tag), movedEntries } });
  },
);

export const prune = asyncHandler(
  async (req: ValidatedRequest<typeof PruneTagsRequestSchema, ApiSuccess<PruneTagsResponse>>, res: Reply<PruneTagsResponse>) => {
    res.json({ success: true, data: await tagService.prune(authOf(req), requestContext(req)) });
  },
);
