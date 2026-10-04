import { queue } from "../adapters/adapter.queue.js";

/** Health of the background queue, for the admin "jobs" page. */
export const queueStats = () => queue.stats();
