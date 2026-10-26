// A fixed-window rate limiter, kept in memory.
// Rule: at most `limit` requests per client in each window of `windowMs`.
export function createRateLimiter({ limit, windowMs }) {
  const clients = new Map(); // key (for example the IP address) -> { count, resetAt }

  // Call this once per request. It tells you whether the request may go on.
  function check(key) {
    const now = Date.now();
    let entry = clients.get(key);

    // First request, or the old window is over: start a fresh window.
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(key, entry);
    }

    entry.count++;

    return {
      allowed: entry.count <= limit,
      remaining: Math.max(0, limit - entry.count),
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000), // time until the window resets
    };
  }

  // Housekeeping: forget clients whose window is over, so the Map does not grow forever.
  const sweeper = setInterval(() => {
    const now = Date.now();
    console.log(`Sweeper: ${clients.size} clients before, ${[...clients].filter(([key, entry]) => now >= entry.resetAt).length} expired`);
    for (const [key, entry] of clients) if (now >= entry.resetAt) clients.delete(key);
  }, windowMs);
  //sweeper.unref(); // do not keep the process alive just for this timer

  return { check, limit };
}
