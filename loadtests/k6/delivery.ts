/**
 * Load test for the public Delivery API (GET /api/v1/delivery/*).
 *
 * Each endpoint is its own k6 scenario with a CONSTANT ARRIVAL RATE: k6 starts RATE new requests every second no
 * matter how slow the server is (an "open model", like real users). Scenarios run one after another by default, so
 * every endpoint gets its own clean measurement window.
 *
 * Settings (environment variables, pass with -e NAME=value):
 *   BASE_URL   required. Site origin, e.g. https://abc123.execute-api.ap-southeast-2.amazonaws.com
 *   RATE       requests per second per endpoint (default 10, deliberately low; set 500 for the real test)
 *   DURATION   how long each endpoint is tested (default 30s)
 *   ENDPOINTS  comma-separated subset of endpoint names (default: all), e.g. categories,search
 *   PARALLEL   "true" runs all selected endpoints at the same time (total load = RATE x endpoints)
 */
import http from "k6/http";
import { check } from "k6";
import { Counter } from "k6/metrics";

const BASE_URL = (__ENV.BASE_URL || "").replace(/\/$/, "");
if (!BASE_URL) {
  throw new Error("Set BASE_URL, e.g. k6 run -e BASE_URL=https://abc123.execute-api.ap-southeast-2.amazonaws.com ...");
}
const RATE = Number(__ENV.RATE || 10);
const DURATION = __ENV.DURATION || "30s";
const PARALLEL = __ENV.PARALLEL === "true";

/** The nine Delivery API endpoints, with real slugs from the seeded content. */
const ENDPOINTS: Record<string, string> = {
  categories: "/api/v1/delivery/categories",
  category: "/api/v1/delivery/categories/javascript",
  entries: "/api/v1/delivery/categories/javascript/sections/interview-questions/entries?page=1&limit=20",
  entry: "/api/v1/delivery/categories/javascript/sections/interview-questions/entries/what-is-a-closure",
  questions: "/api/v1/delivery/questions?page=1&limit=20",
  tags: "/api/v1/delivery/tags",
  tag: "/api/v1/delivery/tags/react",
  search: "/api/v1/delivery/search?q=closure",
  settings: "/api/v1/delivery/settings",
};

const selected = (__ENV.ENDPOINTS ? __ENV.ENDPOINTS.split(",").map((name) => name.trim()) : Object.keys(ENDPOINTS))
  .filter((name) => {
    if (!ENDPOINTS[name]) throw new Error(`Unknown endpoint "${name}". Known: ${Object.keys(ENDPOINTS).join(", ")}`);
    return true;
  });

/** Duration in seconds, so sequential scenarios can be given start offsets. */
const durationSeconds = (value: string): number => {
  const match = /^(\d+)(s|m)$/.exec(value);
  if (!match) throw new Error(`DURATION must look like 30s or 2m, got "${value}"`);
  return Number(match[1]) * (match[2] === "m" ? 60 : 1);
};
const GAP_SECONDS = 5; // let the previous scenario's slow requests finish before the next one starts

// Enough virtual users to keep RATE requests in flight when each takes ~0.5 s (from India to Sydney is ~150 ms
// before any server time). k6 adds more, up to maxVUs, if responses get slower.
const preAllocatedVUs = Math.max(10, Math.ceil(RATE * 0.5));
const maxVUs = Math.max(50, RATE * 4);

export const options = {
  scenarios: Object.fromEntries(
    selected.map((name, index) => [
      name,
      {
        executor: "constant-arrival-rate",
        rate: RATE,
        timeUnit: "1s",
        duration: DURATION,
        preAllocatedVUs,
        maxVUs,
        startTime: PARALLEL ? "0s" : `${index * (durationSeconds(DURATION) + GAP_SECONDS)}s`,
        exec: "hit",
        env: { ENDPOINT: name },
        tags: { endpoint: name },
      },
    ]),
  ),
  // A 429 is the rate limiter doing its job, not a broken request, so it does not count as "failed".
  // Each endpoint gets its own lines in the summary thanks to the endpoint tag.
  thresholds: Object.fromEntries(
    selected.flatMap((name) => [
      [`http_req_duration{endpoint:${name}}`, ["p(95)<500"]],
      [`http_req_failed{endpoint:${name}}`, ["rate<0.01"]],
      [`status_429{endpoint:${name}}`, ["count>=0"]],
      [`status_5xx{endpoint:${name}}`, ["count>=0"]],
    ]),
  ),
  summaryTrendStats: ["avg", "med", "p(95)", "p(99)", "max"],
};

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 399 }, 429));

const status429 = new Counter("status_429");
const status5xx = new Counter("status_5xx");

export function hit(): void {
  const name = __ENV.ENDPOINT;
  const res = http.get(`${BASE_URL}${ENDPOINTS[name]}`, { tags: { name } });
  if (res.status === 429) status429.add(1);
  if (res.status >= 500) status5xx.add(1);
  check(res, { "status is 200": (r) => r.status === 200 });
}
