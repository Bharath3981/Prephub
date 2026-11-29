# Load tests (k6)

[k6](https://k6.io) load tests for PrepHub. k6 is a single binary (`brew install k6`); the test scripts are TypeScript
and k6 runs them directly, so there is no `package.json` here.

## Delivery API

`k6/delivery.ts` tests the nine public, read-only Delivery endpoints:

| Name | Endpoint |
|---|---|
| `categories` | `GET /api/v1/delivery/categories` |
| `category` | `GET /api/v1/delivery/categories/:category` |
| `entries` | `GET /api/v1/delivery/categories/:category/sections/:section/entries` |
| `entry` | `GET /api/v1/delivery/categories/:category/sections/:section/entries/:entry` |
| `questions` | `GET /api/v1/delivery/questions` |
| `tags` | `GET /api/v1/delivery/tags` |
| `tag` | `GET /api/v1/delivery/tags/:tag` |
| `search` | `GET /api/v1/delivery/search?q=` |
| `settings` | `GET /api/v1/delivery/settings` |

Each endpoint is a **constant-arrival-rate** scenario: k6 starts `RATE` new requests every second whatever the response
time (an open model, like real users). By default the endpoints run **one after another**, each for `DURATION`, so
every endpoint gets its own clean result.

| Variable | Default | Meaning |
|---|---|---|
| `BASE_URL` | PrepHub API Gateway URL (set by `yarn k6:delivery`) | site origin to test |
| `RATE` | `10` | requests per second per endpoint (low on purpose; raise it on purpose) |
| `DURATION` | `30s` | how long each endpoint runs (`30s`, `2m`) |
| `ENDPOINTS` | all | comma-separated names from the table |
| `PARALLEL` | `false` | `true` runs the selected endpoints at the same time (total = `RATE` x endpoints) |

Run from the repository root with `yarn k6:delivery`. Set any variable in front of the command; anything left out uses
the default (`BASE_URL` defaults to the PrepHub API Gateway URL).

Smoke test (10 requests per second, all endpoints, one after another):

```bash
yarn k6:delivery
```

One endpoint at 500 requests per second for 30 seconds:

```bash
RATE=500 ENDPOINTS=categories yarn k6:delivery
```

Every endpoint at 500 requests per second, one after another (about 5 minutes):

```bash
RATE=500 yarn k6:delivery
```

All endpoints at the same time for 1 minute (total load = 9 x RATE):

```bash
RATE=100 DURATION=1m PARALLEL=true yarn k6:delivery
```

Against a local API instead of AWS:

```bash
BASE_URL=http://localhost:5001 RATE=50 yarn k6:delivery
```

## Live dashboard and HTML report

`yarn k6:delivery` turns on k6's built-in **web dashboard**:

- While the test runs, a browser tab opens at <http://127.0.0.1:5665> with live charts: request rate, response times
  (p90/p95/p99), failures, virtual users and data transfer, updated every 10 seconds.
- When the test ends, the same charts are saved as one self-contained HTML file in `loadtests/reports/`, named
  `delivery-YYYYMMDD-HHMMSS.html`. Open it any time (`open loadtests/reports/<file>.html`); the folder is git-ignored.
- Runs shorter than about 10 seconds skip the saved report ("not enough data").
- `K6_WEB_DASHBOARD_OPEN=false` stops the browser tab from opening; `K6_WEB_DASHBOARD=false` turns the dashboard off.

## Reading the result

- `http_reqs`: requests actually sent per second. Lower than `RATE` means k6 ran out of virtual users because responses
  were too slow (look for `dropped_iterations`).
- `http_req_duration{endpoint:...}`: latency per endpoint; the threshold is p95 under 500 ms.
- `http_req_failed`: share of errors. `429` is **not** counted as a failure (it is the rate limiter working).
- `status_429` and `status_5xx`: how many requests were throttled, and how many the server failed.
- A crossed threshold makes k6 exit with code 99 and print which metrics failed.

## Before a heavy run

- Latency from India to Sydney is about 150 ms before any server work, so some of every number is the network.
- 500 requests per second for 30 seconds is 15,000 requests; all nine endpoints is 135,000. API Gateway costs about
  $1 per million, but responses also cost data transfer out. Stay on short durations.
- The current AWS setup (one 0.25 vCPU API task, `db.t4g.micro`) is far below 500 requests per second; expect high
  latency, timeouts or 5xx errors. That is the point of the test: find the limit, then decide where to fix it (more
  tasks, caching, CloudFront, rate limits).
- Only load test your own systems. API Gateway throttling and WAF rules will answer with `429` / `403` once they exist.
