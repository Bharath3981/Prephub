import { z } from "zod";

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  uptimeSeconds: z.number().int().describe("Seconds since the server started"),
  timestamp: z.string().describe("Current server time (ISO 8601)"),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const ReadinessResponseSchema = z.object({
  status: z.literal("ready"),
  database: z.literal("up"),
});
export type ReadinessResponse = z.infer<typeof ReadinessResponseSchema>;
