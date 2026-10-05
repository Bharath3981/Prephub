import { Router } from "express";
import { getJobs } from "../controllers/controller.job.management.js";
import { GetJobsRequestSchema } from "../dtos/dto.job.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const jobManagementRouter = Router();

const base = "/api/v1/management/jobs";

jobManagementRouter.use(base, protect);
jobManagementRouter.get(base, authorize("jobs.view"), validate(GetJobsRequestSchema), getJobs);
