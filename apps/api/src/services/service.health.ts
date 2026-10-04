import { ServiceUnavailableError } from "../errors/error.app.js";
import { logger } from "../utils/util.logger.js";
import * as healthRepo from "../repos/repo.health.js";

/**
 * Readiness: can this instance serve traffic right now? (Liveness, GET /health, only says
 * the process is alive.) A load balancer stops sending requests to an instance that is
 * not ready, without restarting it.
 */
export const checkReadiness = async () => {
  try {
    await healthRepo.ping();
  } catch (err) {
    logger.error({ err }, "Readiness check failed: database unreachable");
    throw new ServiceUnavailableError("Database is not reachable");
  }
  return { status: "ready" as const, database: "up" as const };
};
