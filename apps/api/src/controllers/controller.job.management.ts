import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type { GetJobsRequestSchema, JobsResponse } from "../dtos/dto.job.management.js";
import * as jobService from "../services/service.job.js";
import type { ValidatedRequest } from "../types/type.request.js";

export const getJobs = (
  _req: ValidatedRequest<typeof GetJobsRequestSchema, ApiSuccess<JobsResponse>>,
  res: Response<ApiSuccess<JobsResponse>>,
) => {
  res.json({ success: true, data: jobService.queueStats() });
};
