import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  GetSettingsRequestSchema,
  SettingsResponse,
  UpdateSettingsRequestSchema,
} from "../dtos/dto.settings.js";
import * as settingsService from "../services/service.settings.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

export const get = asyncHandler(
  async (
    _req: ValidatedRequest<typeof GetSettingsRequestSchema, ApiSuccess<SettingsResponse>>,
    res: Response<ApiSuccess<SettingsResponse>>,
  ) => {
    res.json({ success: true, data: { settings: await settingsService.listAll() } });
  },
);

export const update = asyncHandler(
  async (
    req: ValidatedRequest<typeof UpdateSettingsRequestSchema, ApiSuccess<SettingsResponse>>,
    res: Response<ApiSuccess<SettingsResponse>>,
  ) => {
    const settings = await settingsService.update(req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { settings } });
  },
);
