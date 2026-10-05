import { queue } from "../adapters/adapter.queue.js";
import { handlePasswordResetRequested } from "./job.password-reset.js";

/** Connects every job name to its handler. Called once at startup (server.ts). */
export const registerJobs = (): void => {
  queue.register("password-reset.requested", handlePasswordResetRequested);
};
