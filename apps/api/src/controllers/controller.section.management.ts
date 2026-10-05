import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CreateSectionRequestSchema,
  DeleteSectionRequestSchema,
  DeleteSectionResponse,
  GetSectionRequestSchema,
  ListSectionsRequestSchema,
  ReorderSectionsRequestSchema,
  SectionListResponse,
  SectionResponse,
  UpdateSectionRequestSchema,
} from "../dtos/dto.section.management.js";
import { toSectionManagement } from "../mappers/mapper.section.js";
import * as sectionService from "../services/service.section.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

export const list = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListSectionsRequestSchema, ApiSuccess<SectionListResponse>>,
    res: Response<ApiSuccess<SectionListResponse>>,
  ) => {
    const sections = await sectionService.listByCategory(req.params.categoryId, req.query.status);
    res.json({ success: true, data: { sections: sections.map(toSectionManagement) } });
  },
);

export const get = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetSectionRequestSchema, ApiSuccess<SectionResponse>>,
    res: Response<ApiSuccess<SectionResponse>>,
  ) => {
    const section = await sectionService.get(req.params.id);
    res.json({ success: true, data: { section: toSectionManagement(section) } });
  },
);

export const create = asyncHandler(
  async (
    req: ValidatedRequest<typeof CreateSectionRequestSchema, ApiSuccess<SectionResponse>>,
    res: Response<ApiSuccess<SectionResponse>>,
  ) => {
    const section = await sectionService.create(req.params.categoryId, req.body, authOf(req), requestContext(req));
    res.status(201).json({ success: true, data: { section: toSectionManagement(section) } });
  },
);

export const update = asyncHandler(
  async (
    req: ValidatedRequest<typeof UpdateSectionRequestSchema, ApiSuccess<SectionResponse>>,
    res: Response<ApiSuccess<SectionResponse>>,
  ) => {
    const section = await sectionService.update(req.params.id, req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { section: toSectionManagement(section) } });
  },
);

export const remove = asyncHandler(
  async (
    req: ValidatedRequest<typeof DeleteSectionRequestSchema, ApiSuccess<DeleteSectionResponse>>,
    res: Response<ApiSuccess<DeleteSectionResponse>>,
  ) => {
    const result = await sectionService.remove(req.params.id, { cascade: req.query.cascade }, authOf(req), requestContext(req));
    res.json({ success: true, data: result });
  },
);

export const reorder = asyncHandler(
  async (
    req: ValidatedRequest<typeof ReorderSectionsRequestSchema, ApiSuccess<SectionListResponse>>,
    res: Response<ApiSuccess<SectionListResponse>>,
  ) => {
    await sectionService.reorder(req.params.categoryId, req.body.ids, authOf(req), requestContext(req));
    const sections = await sectionService.listByCategory(req.params.categoryId);
    res.json({ success: true, data: { sections: sections.map(toSectionManagement) } });
  },
);
