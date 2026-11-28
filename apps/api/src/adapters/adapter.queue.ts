import type { RequestContext } from "../services/service.audit.js";
import { logger } from "../utils/util.logger.js";

/** Every job type and the data it carries. Adding a job = adding a line here. */
export interface JobPayloads {
  /** `invite: true` is the "welcome, set your password" email sent when an admin creates a user. */
  "password-reset.requested": {
    email: string;
    context: RequestContext;
    invite?: boolean;
    /**
     * Set when the caller already issued the token because the link is shown on screen (to an admin, or by
     * forgot-password with SHOW_RESET_LINK), so the email must carry the SAME link.
     */
    link?: string;
    /** An admin started this (invite or "send password reset"), not the account owner. */
    byAdmin?: boolean;
  };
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
  /** A snapshot for the admin "jobs" page. */
  stats(): JobQueueStats;
}

export interface JobStats {
  name: string;
  enqueued: number;
  succeeded: number;
  retried: number;
  deadLettered: number;
  running: number;
  lastError: string | null;
  lastFinishedAt: string | null;
}

export interface DeadLetter {
  job: string;
  attempts: number;
  error: string;
  at: string;
}

export interface JobQueueStats {
  driver: string;
  startedAt: string;
  registeredJobs: string[];
  jobs: JobStats[];
  /** The most recent jobs that failed for good (payloads are not included: they hold emails). */
  deadLetters: DeadLetter[];
}

const MAX_ATTEMPTS = 3;

/**
 * In-process queue: runs jobs in the background of this same Node process, retrying with
 * exponential backoff. Fine for development; the limits are real: jobs are lost if the
 * process dies, and there is no separate worker. SQS or BullMQ fix both.
 */
class InMemoryQueue implements JobQueue {
  private handlers = new Map<string, (payload: unknown) => Promise<void>>();
  private counters = new Map<string, JobStats>();
  private deadLetters: DeadLetter[] = [];
  private readonly startedAt = new Date().toISOString();

  private statsFor(name: string): JobStats {
    let entry = this.counters.get(name);
    if (!entry) {
      entry = { name, enqueued: 0, succeeded: 0, retried: 0, deadLettered: 0, running: 0, lastError: null, lastFinishedAt: null };
      this.counters.set(name, entry);
    }
    return entry;
  }

  stats(): JobQueueStats {
    return {
      driver: "in-memory",
      startedAt: this.startedAt,
      registeredJobs: [...this.handlers.keys()],
      jobs: [...new Set([...this.handlers.keys(), ...this.counters.keys()])].map((name) => ({ ...this.statsFor(name) })),
      deadLetters: [...this.deadLetters],
    };
  }

  register<N extends JobName>(name: N, handler: JobHandler<N>): void {
    this.handlers.set(name, handler as unknown as (payload: unknown) => Promise<void>);
  }

  async enqueue<N extends JobName>(name: N, payload: JobPayloads[N]): Promise<void> {
    this.statsFor(name).enqueued += 1;
    // Returns immediately; the job runs after the current request has finished.
    setImmediate(() => void this.run(name, payload, 1));
  }

  private async run(name: string, payload: unknown, attempt: number): Promise<void> {
    const handler = this.handlers.get(name);
    if (!handler) {
      logger.error({ job: name }, "No handler registered for job");
      return;
    }
    const stats = this.statsFor(name);
    stats.running += 1;
    try {
      await handler(payload);
      stats.succeeded += 1;
      stats.lastFinishedAt = new Date().toISOString();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      stats.lastError = message;
      stats.lastFinishedAt = new Date().toISOString();
      if (attempt < MAX_ATTEMPTS) {
        stats.retried += 1;
        const delayMs = 1000 * 2 ** (attempt - 1); // 1s, then 2s
        logger.warn({ err, job: name, attempt }, "Job failed, will retry");
        setTimeout(() => void this.run(name, payload, attempt + 1), delayMs);
      } else {
        // A real queue would move this to a dead-letter queue for inspection.
        stats.deadLettered += 1;
        this.deadLetters = [{ job: name, attempts: attempt, error: message, at: new Date().toISOString() }, ...this.deadLetters].slice(0, 20);
        logger.error({ err, job: name, attempt }, "Job failed permanently (dead letter)");
      }
    } finally {
      stats.running -= 1;
    }
  }
}

export const queue: JobQueue = new InMemoryQueue();
