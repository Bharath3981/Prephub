import type { Request, Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type { HealthResponse } from "../dtos/dto.health.js";

export const getHealth = (_req: Request, res: Response<ApiSuccess<HealthResponse>>) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};
