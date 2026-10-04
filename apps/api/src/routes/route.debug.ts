// TEMPORARY: demo route for validation (step 0.3). Removed after the step.
import { Router } from "express";
import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import {
  CreateDemoItemRequestSchema,
  type DemoItemResponse,
} from "../dtos/dto.debug.js";
import { validate } from "../middlewares/middleware.validate.js";
import type { ValidatedRequest } from "../types/type.request.js";

export const debugRouter = Router();

debugRouter.post(
  "/debug/items",
  validate(CreateDemoItemRequestSchema),
  (
    req: ValidatedRequest<typeof CreateDemoItemRequestSchema, ApiSuccess<DemoItemResponse>>,
    res: Response<ApiSuccess<DemoItemResponse>>,
  ) => {
    // req.body and req.query are typed here, no casting needed.
    const { name, slug, tags } = req.body;
    const { page } = req.query;
    res.status(201).json({
      success: true,
      data: { name, slug, tags, page, pageType: typeof page },
    });
  },
);
