import { z } from "zod";

export const JobStatsSchema = z.object({
  name: z.string(),
  enqueued: z.number().int(),
  succeeded: z.number().int(),
  retried: z.number().int().describe("Failed attempts that were scheduled again"),
  deadLettered: z.number().int().describe("Jobs that failed for good after every retry"),
  running: z.number().int(),
  lastError: z.string().nullable(),
  lastFinishedAt: z.string().nullable().describe("ISO 8601"),
});

export const JobsResponseSchema = z.object({
  driver: z.string().describe("in-memory today; SQS or BullMQ later"),
  startedAt: z.string().describe("ISO 8601; counters reset when the process restarts (in-memory driver)"),
  registeredJobs: z.array(z.string()),
  jobs: z.array(JobStatsSchema),
  deadLetters: z.array(z.object({ job: z.string(), attempts: z.number().int(), error: z.string(), at: z.string() })),
});
export type JobsResponse = z.infer<typeof JobsResponseSchema>;

export const GetJobsRequestSchema = z.object({
  body: z.object({}).default({}),
  params: z.object({}).default({}),
  query: z.object({}).default({}),
});
