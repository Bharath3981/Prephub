import { Router } from "express";
import { getHealth } from "../controllers/controller.health.js";

export const healthRouter = Router();

healthRouter.get("/health", getHealth);
