import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  ExampleStateRequestSchema,
  ExampleStateResponse,
  PlaceExampleOrderRequestSchema,
  PlaceExampleOrderResponse,
  ResetExampleRequestSchema,
} from "../dtos/dto.example-order.js";
import * as exampleOrderService from "../services/service.example-order.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";

export const place = asyncHandler(
  async (req: ValidatedRequest<typeof PlaceExampleOrderRequestSchema, ApiSuccess<PlaceExampleOrderResponse>>, res: Response<ApiSuccess<PlaceExampleOrderResponse>>) => {
    res.status(201).json({ success: true, data: await exampleOrderService.placeOrder(req) });
  },
);

export const state = asyncHandler(
  async (_req: ValidatedRequest<typeof ExampleStateRequestSchema, ApiSuccess<ExampleStateResponse>>, res: Response<ApiSuccess<ExampleStateResponse>>) => {
    res.json({ success: true, data: await exampleOrderService.getState() });
  },
);

export const reset = asyncHandler(
  async (req: ValidatedRequest<typeof ResetExampleRequestSchema, ApiSuccess<ExampleStateResponse>>, res: Response<ApiSuccess<ExampleStateResponse>>) => {
    res.json({ success: true, data: await exampleOrderService.reset(req.body.stock) });
  },
);
