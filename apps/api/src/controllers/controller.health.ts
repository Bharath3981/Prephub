import type { Request, Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type { HealthResponse, ReadinessResponse } from "../dtos/dto.health.js";
import * as healthService from "../services/service.health.js";
import { asyncHandler } from "../utils/util.async-handler.js";

export const getHealth = (error:any, _req: Request, res: Response<ApiSuccess<HealthResponse>>) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};

export const getReadiness = asyncHandler(
  async (_req, res: Response<ApiSuccess<ReadinessResponse>>) => {
    const data = await healthService.checkReadiness();
    res.json({ success: true, data });
  },
);
