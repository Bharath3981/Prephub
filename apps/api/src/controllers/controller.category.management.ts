import type { Response } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CategoryListResponse,
  CategoryResponse,
  CreateCategoryRequestSchema,
  DeleteCategoryRequestSchema,
  DeleteCategoryResponse,
  GetCategoryRequestSchema,
  ListCategoriesRequestSchema,
  ReorderCategoriesRequestSchema,
  UpdateCategoryRequestSchema,
} from "../dtos/dto.category.management.js";
import { toCategoryManagement } from "../mappers/mapper.category.js";
import * as categoryService from "../services/service.category.js";
import type { AuthContext } from "../types/type.auth.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { requestContext } from "../utils/util.request-context.js";

/** Routes behind `protect` always have req.auth; this keeps the types honest. */
const authOf = (req: { auth?: AuthContext }): AuthContext => {
  if (!req.auth) throw new UnauthorizedError();
  return req.auth;
};

export const list = asyncHandler(
  async (
    req: ValidatedRequest<typeof ListCategoriesRequestSchema, ApiSuccess<CategoryListResponse>>,
    res: Response<ApiSuccess<CategoryListResponse>>,
  ) => {
    const { rows, total } = await categoryService.list(req.query);
    const { page, limit } = req.query;
    res.json({
      success: true,
      data: { categories: rows.map(toCategoryManagement) },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  },
);

export const get = asyncHandler(
  async (
    req: ValidatedRequest<typeof GetCategoryRequestSchema, ApiSuccess<CategoryResponse>>,
    res: Response<ApiSuccess<CategoryResponse>>,
  ) => {
    const category = await categoryService.get(req.params.id);
    res.json({ success: true, data: { category: toCategoryManagement(category) } });
  },
);

export const create = asyncHandler(
  async (
    req: ValidatedRequest<typeof CreateCategoryRequestSchema, ApiSuccess<CategoryResponse>>,
    res: Response<ApiSuccess<CategoryResponse>>,
  ) => {
    const category = await categoryService.create(req.body, authOf(req), requestContext(req));
    res.status(201).json({ success: true, data: { category: toCategoryManagement(category) } });
  },
);

export const update = asyncHandler(
  async (
    req: ValidatedRequest<typeof UpdateCategoryRequestSchema, ApiSuccess<CategoryResponse>>,
    res: Response<ApiSuccess<CategoryResponse>>,
  ) => {
    const category = await categoryService.update(req.params.id, req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { category: toCategoryManagement(category) } });
  },
);

export const remove = asyncHandler(
  async (
    req: ValidatedRequest<typeof DeleteCategoryRequestSchema, ApiSuccess<DeleteCategoryResponse>>,
    res: Response<ApiSuccess<DeleteCategoryResponse>>,
  ) => {
    const result = await categoryService.remove(
      req.params.id,
      { cascade: req.query.cascade },
      authOf(req),
      requestContext(req),
    );
    res.json({ success: true, data: result });
  },
);

export const reorder = asyncHandler(
  async (
    req: ValidatedRequest<typeof ReorderCategoriesRequestSchema, ApiSuccess<CategoryListResponse>>,
    res: Response<ApiSuccess<CategoryListResponse>>,
  ) => {
    await categoryService.reorder(req.body.ids, authOf(req), requestContext(req));
    const { rows } = await categoryService.list({ page: 1, limit: 100 });
    res.json({ success: true, data: { categories: rows.map(toCategoryManagement) } });
  },
);
