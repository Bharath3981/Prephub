import type { RequestContext } from "../services/service.audit.js";
import { logger } from "../utils/util.logger.js";

/** Every job type and the data it carries. Adding a job = adding a line here. */
export interface JobPayloads {
  "password-reset.requested": { email: string; context: RequestContext };
}
export type JobName = keyof JobPayloads;
type JobHandler<N extends JobName> = (payload: JobPayloads[N]) => Promise<void>;

/**
 * What the rest of the app knows about queues (the Strategy/Adapter boundary).
 * Today: an in-process queue. Later: BullMQ (Redis) or SQS, with no change to callers.
 */
export interface JobQueue {
  register<N extends JobName>(name: N, handler: JobHandler<N>): void;
  enqueue<N extends JobName>(name: N, payload: JobPayloads[N]): Promise<void>;
}

const MAX_ATTEMPTS = 3;

/**
 * In-process queue: runs jobs in the background of this same Node process, retrying with
 * exponential backoff. Fine for development; the limits are real: jobs are lost if the
 * process dies, and there is no separate worker. SQS or BullMQ fix both.
 */
class InMemoryQueue implements JobQueue {
  private handlers = new Map<string, (payload: unknown) => Promise<void>>();

  register<N extends JobName>(name: N, handler: JobHandler<N>): void {
    this.handlers.set(name, handler as unknown as (payload: unknown) => Promise<void>);
  }

  async enqueue<N extends JobName>(name: N, payload: JobPayloads[N]): Promise<void> {
    // Returns immediately; the job runs after the current request has finished.
    setImmediate(() => void this.run(name, payload, 1));
  }

  private async run(name: string, payload: unknown, attempt: number): Promise<void> {
    const handler = this.handlers.get(name);
    if (!handler) {
      logger.error({ job: name }, "No handler registered for job");
      return;
    }
    try {
      await handler(payload);
    } catch (err) {
      if (attempt < MAX_ATTEMPTS) {
        const delayMs = 1000 * 2 ** (attempt - 1); // 1s, then 2s
        logger.warn({ err, job: name, attempt }, "Job failed, will retry");
        setTimeout(() => void this.run(name, payload, attempt + 1), delayMs);
      } else {
        // A real queue would move this to a dead-letter queue for inspection.
        logger.error({ err, job: name, attempt }, "Job failed permanently (dead letter)");
      }
    }
  }
}

export const queue: JobQueue = new InMemoryQueue();
