# AWS interview questions

Questions collected while deploying PrepHub to AWS, grouped by deployment step. Each has a short answer to say in an
interview, then the detail behind it.

## Step 0: Account safety and CLI access

### Q1. How do you secure a new AWS account on day one?

**Interview answer:** I lock away the root user with MFA, no access keys and no daily use, and work through roles that
give temporary credentials. I also set budgets and usage alerts before creating any resources.

**Detailed explanation**

- **Root user:** the sign-up identity. It can do everything, including closing the account, and IAM policies cannot
  restrict it inside its own account.
- **Daily access:** SSO (IAM Identity Center) or an IAM role. Give only the permissions the job needs
  (least privilege). Full admin is acceptable for a personal learning account, not for a team.
- **MFA:** on every identity that can sign in.
- **Cost alerts:** AWS Budgets plus Free Tier alerts.
- **Wider checklist:** CloudTrail for the audit trail, block public access on S3, pick the regions you use.
- **PrepHub example:** a Free plan account, a $15 monthly budget that excludes credits, and CLI access through a role.
- **Common mistake:** creating root access keys for the CLI.

### Q2. What is the difference between an IAM user and an IAM role? Why prefer roles?

**Interview answer:** A user is a permanent identity with long-lived credentials, while a role has none of its own and is
assumed to get credentials that expire. Roles are preferred because a leaked credential stops working after a short time
and there is no secret to store or rotate.

**Detailed explanation**

| | IAM user | IAM role |
|---|---|---|
| Credentials | Password, access keys (long-lived) | Temporary, issued by STS |
| Used by | One person or one legacy script | People, AWS services, other accounts, CI |
| Rotation | Your job | Automatic expiry |

- A role has a **trust policy** (who may assume it) and **permission policies** (what it may do).
- **PrepHub examples:** you sign in through `AccountFullAccessRole`. Later, ECS tasks get a task role, and GitHub
  Actions assumes a role through OIDC, so no AWS keys are stored in GitHub.
- **Common mistake:** putting access keys in a `.env` file on a server that could use a role.
- **Follow-up:** *Task role or execution role in ECS?* The execution role lets ECS pull the image and write logs; the
  task role is what your application code uses.

### Q3. Does an AWS budget stop spending when the limit is reached?

**Interview answer:** No, a budget only notifies you when actual or forecasted cost crosses a threshold, and the cost
data is delayed by hours. Budget actions can restrict permissions or stop some resources, but they are not a hard cap.

**Detailed explanation**

- **Alert types:** *actual* (already spent) and *forecasted* (expected by the end of the period). Forecasts need some
  weeks of history.
- **Delivery:** email or an SNS topic, which can feed Slack or a Lambda.
- **Budget actions:** apply an IAM policy or a service control policy, or stop selected EC2 or RDS instances.
- **With credits:** exclude credits from the budget, otherwise net cost stays at $0 and no alert fires.
- **Real control of cost:** delete or stop what you do not use, and avoid always-on items such as NAT gateways and load
  balancers in a learning setup.

### Q4. What does `--profile prephub` do, and why use `aws login` instead of access keys?

**Interview answer:** The flag tells the CLI to use the settings and credentials stored under that profile name.
`aws login` gets temporary credentials from my browser sign-in, so no permanent secret sits on the laptop to be leaked.

**Detailed explanation**

- A **profile** is a named block of settings in `~/.aws/config`, such as the region and how to get credentials.
- `aws login` (AWS CLI 2.32 or later) opens the browser, uses the console session and caches short-lived credentials,
  which the CLI refreshes until the sign-in session ends. After that, log in again.
- Access keys do not expire by themselves and can leak through git commits, logs or a stolen laptop.
- Check who you are before changing anything:

```bash
aws sts get-caller-identity --profile prephub
```

### Q5. Your laptop also has production profiles. Would you set `AWS_PROFILE` in the shell startup file or pass `--profile` each time?

**Interview answer:** I pass `--profile`, or export `AWS_PROFILE` only in the terminal tab for that project. A global
default makes it easy to run a command against the wrong account without noticing.

**Detailed explanation**

- **Trade-off:** typing the flag is more work, but each command shows which account it targets. `export` is convenient
  but invisible after a while.
- `--profile` on a command overrides `AWS_PROFILE`.
- **Extra safety:** show the active profile in the shell prompt, run `get-caller-identity` before destructive commands,
  keep production roles read-only by default, and pin the account in infrastructure code (the CDK `env` setting).

## Step 1: Docker

Run PrepHub in containers (from the repo root). The web image needs a running API while it builds.

```bash
docker compose up -d --build api
```

```bash
docker compose up -d --build web
```

Stop with `docker compose stop`; remove everything, including the container database, with `docker compose down -v`.

### Q1. Why use a multi-stage Dockerfile?

**Interview answer:** One stage has the compilers and development dependencies to build the app, and the final stage
copies only what is needed to run it. The result is a smaller image with less to attack.

**Detailed explanation**

- Each `FROM` starts a new stage; `COPY --from` moves files between stages. Only the target stage is shipped.
- PrepHub's API: `deps` → `build` (Prisma client, `tsc`) → `prod-deps` → `runner`. The extra `tools` stage runs
  migrations.
- The web app uses Next.js `output: "standalone"`, which traces the files the server needs.
- **Honest limit:** the API image is still large because the Prisma packages come along with the production install.

### Q2. Why copy `package.json` and `yarn.lock` before the source code?

**Interview answer:** Docker caches each layer and reuses it while its inputs are unchanged. Copying the package files
first means dependencies are reinstalled only when they change, not on every code edit.

**Detailed explanation**

- Once one layer changes, every layer after it is rebuilt, so put the slow, rarely changing steps first.
- `--frozen-lockfile` fails the build instead of silently installing different versions.
- `.dockerignore` keeps `node_modules`, build output and `.env` files out of the build context.

### Q3. Why run `node dist/server.js` instead of `yarn start`, and why not run as root?

**Interview answer:** Running Node directly lets it receive `SIGTERM`, so it can finish requests and close database
connections before exiting. A non-root user limits the damage if the app is compromised.

**Detailed explanation**

- `docker stop` and ECS send `SIGTERM`, wait, then force-kill.
- The JSON form `CMD ["node", "dist/server.js"]` avoids a shell between Docker and the app.
- Node as process 1 gets no default signal handling, so the app must handle the signal (PrepHub's `server.ts` does).
  The other option is an init process (`docker run --init`).
- The official Node images include a `node` user: `USER node`.

### Q4. How do containers reach each other, and what does `localhost` mean inside one?

**Interview answer:** Containers on the same Compose network reach each other by service name, such as `db` or `api`.
Inside a container, `localhost` is that container itself.

**Detailed explanation**

- The API connects to `db:5432`; the web server calls `http://api:5001`.
- `ports: "3000:3000"` publishes a container port to the host. The database publishes none.
- Docker Desktop provides `host.docker.internal` to reach the host, used while building the web image.
- `depends_on` with `condition: service_healthy` waits for a healthcheck, not just for the container to start.

### Q5. Trade-off: should configuration be fixed at build time or read at run time?

**Interview answer:** Read it at run time where possible, so one image can be promoted through every environment.
Build-time values are baked into the image, so changing them means rebuilding.

**Detailed explanation**

- API settings are all run-time environment variables, validated at startup.
- Next.js bakes some values in: `API_URL` in the rewrites and anything used while pre-rendering. `NEXT_PUBLIC_*`
  variables are also build-time.
- PrepHub's web build also calls the API to pre-render pages, so a CI pipeline needs a reachable API at build time.
- Never pass secrets as build arguments: they can be read from the image history.

## Step 2: Network, RDS, secrets and the migrate task

What was built: two security groups (`prephub-app`, `prephub-db` allowing 5432 only from `prephub-app`) in the default
VPC, RDS PostgreSQL `db.t4g.micro` with public access off, SecureString parameters under `/prephub/*` in SSM Parameter
Store, the `ecsTaskExecutionRole` (managed policy plus `ssm:GetParameters` on `/prephub/*`), the `prephub` Fargate
cluster, and the `prephub-migrate` task definition (ARM64) run once to apply migrations and import the content.
First run failed with Prisma `P1000` (password in `DATABASE_URL` did not match); fixed by resetting the RDS password to a
URL-safe value.

### Q1. How do you make sure only your application can reach the database?

**Interview answer:** Keep the database off the internet (public access off, ideally in private subnets) and give it a
security group that allows port 5432 only from the application's security group. Credentials live in a secrets store and
are injected at start, never baked into the image.

**Detailed explanation**

- A security group rule can reference another security group instead of an IP range. Fargate task IPs change on every
  start, but every task carries `prephub-app`, so the rule keeps working.
- Security groups are stateful (replies are allowed automatically) and allow-only; network ACLs are per subnet,
  stateless, and can deny.
- Avoid the VPC's `default` group: it allows all traffic between its members, so anything added later could reach the
  database on every port.

### Q2. What is the difference between the ECS task execution role and the task role?

**Interview answer:** The execution role is used by ECS itself to start the task: pull the image from ECR, read secrets
for environment variables, and write logs. The task role is used by the application code at run time to call AWS APIs
such as S3 or SQS.

**Detailed explanation**

- Both are assumed through STS, so the container never holds long-lived access keys.
- Secrets injected as environment variables are read before the code runs, so `ssm:GetParameters` belongs on the
  execution role. Putting it on the task role makes the task fail with `ResourceInitializationError`.
- The managed `AmazonECSTaskExecutionRolePolicy` covers ECR and `logs:CreateLogStream`/`PutLogEvents`, but not SSM and
  not `logs:CreateLogGroup`.

### Q3. Why did the migration run as a one-off ECS task instead of from a laptop?

**Interview answer:** The database is private, so only something inside the VPC with the app security group can reach
it, and a one-off task from the same image pipeline makes migrations repeatable and auditable. It also keeps the database
closed to the internet instead of opening it for a laptop.

**Detailed explanation**

- The task runs once and stops; exit code 0 means success, and the logs stay in CloudWatch.
- `prisma migrate deploy` only applies committed migrations (never generates new ones), so it is safe in production.
- Running migrations before starting new app tasks is the usual deploy order; a CI pipeline does the same with
  `aws ecs run-task` and waits for exit code 0.

### Q4. A task reaches RDS but fails with "authentication failed" although the password is right. What do you check?

**Interview answer:** First check that the password inside the connection URL is URL-safe or percent-encoded, because
characters like `@ : / ? # %` change how the URL is parsed. Then compare the secret's decrypted value with the RDS
master password, and reset the password if unsure.

**Detailed explanation**

- An auth error (Prisma `P1000`) proves the network path works; a network problem shows as `P1001` or a timeout.
- Look for leading or trailing spaces and line breaks in the stored value.
- Secrets are read when a task starts, so after fixing the parameter, run a new task (no new task definition revision).

### Q5. Trade-off: SSM Parameter Store or Secrets Manager?

**Interview answer:** Parameter Store SecureString for config and simple secrets because standard parameters are free;
Secrets Manager when you need automatic rotation, RDS-managed credentials or cross-account sharing, at $0.40 per secret
per month. ECS injects either one the same way through `valueFrom`.

**Detailed explanation**

- Rotation only reaches running containers when they restart (or if the app reads the secret itself).
- The code does not change between the two: the container just receives an environment variable.

## Step 3: ECS service for the API

What was built: task definition `prephub-api` (Fargate, ARM64, 0.25 vCPU / 0.5 GB, port 5001, secrets from SSM, container
health check on `/health`), and a replica service with desired count 1, rolling updates, the deployment circuit breaker,
Cloud Map service discovery (`prephub.local`, SRV records), public IP and no load balancer. The first deployment failed
three times (old image without the `ALLOW_LOG_EMAIL` fix, because the wrong local image was tagged); the circuit breaker
stopped the loop. Fixed by pushing `api:0.1.2`, creating revision 2 and updating the service.

### Q1. What is the difference between an ECS task and an ECS service?

**Interview answer:** A task is one running copy of a task definition; it runs until its process exits. A service keeps a
desired number of tasks running, replaces failed or unhealthy ones, and rolls out new revisions.

**Detailed explanation**

- One-off jobs (migrations, imports) are tasks: they should stop with exit code 0.
- Long-running servers are services: ECS compares desired count with running count and starts tasks to close the gap
  (self-healing).
- A service can also register tasks in a load balancer or Cloud Map, and scale on metrics.

### Q2. What does the deployment circuit breaker do, and why did "Rollback failed" appear?

**Interview answer:** It watches a deployment and, if new tasks keep failing to start or to become healthy, marks the
deployment failed instead of retrying forever, and can roll back to the last working deployment. On a brand-new service
there is no earlier working deployment, so the rollback itself fails.

**Detailed explanation**

- The threshold is based on the desired count (minimum 3 failed tasks), which is why it stopped after 3 failures.
- With rollback on, a bad release of an existing service goes back to the previous task definition revision automatically.

### Q3. How does a rolling update with minimum 100% and maximum 200% work?

**Interview answer:** ECS starts the new task first (up to 200% of desired), waits until it is running and healthy, then
stops the old one, so capacity never drops below 100%. It needs room for the extra task, and briefly runs two versions at
once.

**Detailed explanation**

- Lower minimums (for example 50%) deploy faster with fewer resources but reduce capacity during the rollout.
- Because old and new versions run side by side for a moment, database migrations must be backward compatible.
- Blue/green (CodeDeploy) is the alternative when you need instant traffic switching or test traffic before the switch.

### Q4. Why can a service end up running old code even though you "pushed the new image"?

**Interview answer:** Because a tag is just a label: if the wrong local image was tagged, or a mutable tag like `latest`
was reused, the task pulls whatever the tag points to. Use immutable, unique tags (version or git SHA) and check the image
digest the task actually runs.

**Detailed explanation**

- ECR immutable tags stop a tag from being moved to a different image.
- The task page shows the image digest (`@sha256:...`); compare it with the digest from `docker push`.
- A log line that differs between versions (as with the changed error message here) is a quick way to tell which code
  is running.

### Q5. Trade-off: Fargate or the EC2 launch type?

**Interview answer:** Fargate when you do not want to manage servers: you pay per task for CPU and memory, and AWS
patches and scales the hosts. EC2 when workloads are large and steady (cheaper with reserved capacity), or need GPUs,
special instance types or host-level access.

**Detailed explanation**

- Security groups live in the EC2 console for historical reasons, but they apply to any network interface, including
  Fargate tasks; using them does not mean using EC2 instances.
- Fargate on ARM64 (Graviton) costs less than x86 for the same size.

## Step 3b: ECS service for the web app (Next.js) and service discovery

### Q1. Why does the web image need two API addresses (`API_URL` and `API_REWRITE_URL`)?

**Interview answer:** The build runs on a laptop and pre-renders pages with real data, so it must reach the API at a
public address; the running server sits inside the VPC and must reach the API at a private name. Next.js rewrites are
fixed at build time, so the in-VPC address has to be given to the build separately.

**Detailed explanation**

- `API_URL` at build time = `http://API_TASK_PUBLIC_IP:5001` (reachable from the Mac through the "My IP" rule).
- `API_REWRITE_URL` = `http://api.prephub.local:5001`, baked into `.next/routes-manifest.json` for `/api/*`.
- At run time the task also gets `API_URL=http://api.prephub.local:5001`, used by server components when ISR
  revalidates a page.
- A private name like `api.prephub.local` only resolves inside the VPC, so it cannot be used by the laptop build.
- In CI/CD the build would run where the API is reachable (or pre-rendering would be skipped), which removes the split.

### Q2. Why did we have to replace the Cloud Map `api` service, and why did the web app need an A record?

**Interview answer:** The service was created with only an SRV record, and Cloud Map does not allow record types to
change after creation (only the TTL). Node's `fetch` resolves host names through A (or AAAA) records and ignores SRV,
so `api.prephub.local` was unresolvable until a new service with both A and SRV existed.

**Detailed explanation**

- SRV records hold host plus port (`1 1 5001 <instance>.api.prephub.local`); A records hold only the IP.
- Browsers and most HTTP clients never look up SRV; they expect the port in the URL.
- Replacement steps: detach the registry from the ECS service, wait for instances to deregister, delete the Cloud Map
  service, create it again with A + SRV, attach it with `containerName` + `containerPort`, force a new deployment.
- The console hides some options ("Add record" disabled); the CLI or infrastructure-as-code exposes them. Create the
  web service's entry with A + SRV from the start.
- Private DNS namespaces are backed by a private Route 53 hosted zone, so the records are visible there.

### Q3. Why is a rule "port 5001 from security group `prephub-app`" better than "5001 from 172.31.0.0/16"?

**Interview answer:** A security group source means "any network interface that carries this group", so it follows the
tasks whatever IPs they get on each deployment. A CIDR range opens the port to everything in the VPC, including
resources that should never talk to the API.

**Detailed explanation**

- Fargate tasks get new private IPs every time they are replaced; group references need no updates.
- Least privilege: only members of the group are allowed, not the whole network.
- A group can reference itself (web and API share `prephub-app` here); in a stricter setup, web and API get separate
  groups and the API group allows 5001 only from the web group.
- Security groups are stateful: return traffic is allowed automatically.

### Q4. The web tasks started fine but were killed by ECS. What happened, and why only the Next.js container?

**Interview answer:** The container health check called `http://localhost:3000`, but the Next.js standalone server
binds to the address in the `HOSTNAME` variable, and on Fargate `HOSTNAME` is the task's own host name, so the server
listened only on the task IP. The check could not connect, failed three times, and ECS replaced the task; setting
`HOSTNAME=0.0.0.0` in the task definition fixed it.

**Detailed explanation**

- The logs showed `Local: http://ip-172-31-...:3000` instead of `0.0.0.0` or `localhost`.
- The Dockerfile's `ENV HOSTNAME=0.0.0.0` was overridden at run time; a task definition environment variable wins.
- Express (`app.listen(port)`) listens on all interfaces by default and does not read `HOSTNAME`, so the API was fine.
- Exit code 143 = SIGTERM from ECS; the stopped reason "Task failed container health checks" pointed at the health
  check, not at the app.
- The health check uses `node -e "fetch(...)"` because the slim image has no `curl`, and `/robots.txt` because it is
  cheap and does not depend on the API (a down API should not kill healthy web tasks).

### Q5. Trade-off: Cloud Map service discovery, an internal load balancer, or ECS Service Connect for web to API?

**Interview answer:** Cloud Map DNS is free and simple, but clients get raw task IPs, DNS caching can point at a dead
task for a TTL, and there is no load-balancer health checking or retries. An internal ALB gives one stable address,
health checks and even spreading (about $16 a month or more); Service Connect adds a managed Envoy proxy with retries
and metrics, at the cost of an extra sidecar per task.

**Detailed explanation**

- Cloud Map: short TTL (15 s) limits stale answers; MULTIVALUE returns up to 8 healthy IPs; registration follows ECS
  task health.
- Internal ALB: also the usual target for API Gateway private integrations and path-based routing between services.
- Service Connect: built on Cloud Map; clients call a short name; the proxy handles retries, timeouts and connection
  draining, and sends traffic metrics to CloudWatch; it uses some of the task's CPU and memory.
- For one task per service in a learning account, Cloud Map is enough; with several replicas and real traffic, an ALB
  or Service Connect is the safer choice.

## Step 4: API Gateway

### Q1. What API types does API Gateway offer (HTTP API, WebSocket API, REST API, REST API Private), and when do you use each?

**Interview answer:** HTTP API is the cheap, fast, simple proxy for Lambda or HTTP backends with JWT auth; REST API is
the older, feature-rich type with API keys, usage plans, request validation, caching and WAF; REST API Private is a REST
API reachable only from inside a VPC; WebSocket API keeps two-way connections open for real-time apps. I default to
HTTP API and choose REST API only when I need one of its extra features.

**Detailed explanation**

**HTTP API** (API Gateway v2)

- A lightweight reverse proxy: routes such as `GET /items` or the catch-all `$default`, each sent to an integration.
- Integrations: Lambda, any public HTTP URL, and private resources through a VPC Link (ALB, NLB or a Cloud Map
  service, which is how PrepHub reaches its ECS tasks without a load balancer).
- Built-in JWT authorizer (Cognito, Auth0 or any OIDC provider), Lambda authorizers, CORS settings, IAM auth.
- Stage-level throttling, access logs, custom domains, automatic deployments.
- About $1 per million requests (the first 300 million a month), lower latency than REST.
- Missing: AWS WAF, API keys and usage plans, request validation, response caching, request and response mapping
  templates, edge-optimized endpoints, X-Ray tracing, private (VPC-only) endpoints.
- Use for: most new APIs, proxies in front of containers or Lambda, PrepHub.

**REST API** (API Gateway v1)

- The original type with the most features: API keys and usage plans (quotas per customer), request validation against
  JSON schemas, response caching per stage, mapping templates (VTL) to reshape requests and responses, mock
  integrations, direct AWS service integrations (for example write to SQS or DynamoDB with no Lambda), canary
  deployments per stage, X-Ray tracing.
- **AWS WAF** can be attached to a stage; HTTP API cannot do this.
- Endpoint types: **Regional** (clients in the same region, or behind your own CloudFront), **Edge-optimized**
  (AWS puts a CloudFront distribution in front), **Private** (see below).
- Private integrations use VPC Link to an NLB (or ALB with the newer VPC link V2), not Cloud Map.
- About $3.50 per million requests, plus cache hours if caching is on.
- Use for: public APIs sold to customers (keys, quotas), APIs that need WAF, validation or caching at the gateway.

**REST API Private**

- A REST API whose endpoint is reachable **only from inside VPCs**, through an interface VPC endpoint
  (`execute-api`), never from the internet.
- A resource policy decides which VPCs or VPC endpoints may call it.
- Use for: internal APIs between teams or microservices, back-office systems, APIs that must never be public.
- Different from a VPC Link: VPC Link lets a *public* API reach *private* backends; a Private API makes the *API itself*
  private.

**WebSocket API**

- Keeps a long-lived two-way connection; both client and server can send messages at any time.
- Routes are chosen by a field in the message (route selection expression, for example `$request.body.action`), plus
  the special routes `$connect`, `$disconnect` and `$default`.
- The backend (usually Lambda) stores connection IDs (for example in DynamoDB) and pushes messages back through the
  `@connections` management API.
- Priced per million messages and per connection minute; connections last at most 2 hours and close after 10 minutes
  idle.
- Use for: chat, live notifications, dashboards, multiplayer games.

**Quick comparison**

| | HTTP API | REST API | REST API Private | WebSocket API |
|---|---|---|---|---|
| Reachable from | internet | internet | VPC only | internet |
| Cost per million | about $1 | about $3.50 | about $3.50 | per message + connection minutes |
| AWS WAF | no | yes | yes | no |
| API keys, usage plans | no | yes | yes | no |
| Caching, validation, mapping templates | no | yes | yes | route selection only |
| JWT authorizer built in | yes | no (Cognito or Lambda authorizer) | no | no (Lambda authorizer on `$connect`) |
| Private backends | VPC Link to ALB, NLB, Cloud Map | VPC Link to NLB/ALB | VPC Link to NLB/ALB | HTTP or Lambda |
| Typical use | most APIs, container proxy | public product APIs, WAF | internal APIs | real-time apps |

**Common limits for all types:** an integration timeout of about 29 seconds (HTTP API up to 30; REST can be raised by
request), a 10 MB payload limit, and per-account throttling (10,000 requests per second by default, soft limit).

**PrepHub choice:** HTTP API with a VPC Link to the Cloud Map `web` service, because it is cheap, needs no load
balancer and gives a stable HTTPS URL. Its main gap is WAF, so the WAF step needs a REST API, an ALB or CloudFront in
front.

### Q2. How does API Gateway throttling work? What are the rate limit and the burst limit?

**Interview answer:** It is a token bucket: every request takes a token, the bucket refills at the rate limit (tokens per
second) and holds at most the burst limit, and a request that finds it empty gets `429 Too Many Requests`. The rate is
the steady average allowed; the burst is the largest spike accepted at once.

**Detailed explanation**

- The bucket starts full; unused tokens build up, but never above the burst limit.
- Example (rate 20, burst 50, a client sending 100 per second): the first second 50 pass, after that about 20 per second
  pass and the rest get `429`.
- PrepHub test: 30 s at 100 per second, about 2,950 requests: about 675 passed (expected 50 + 29 x 20 = 630) and about
  2,280 got `429`. AWS documents throttling as best effort, so counts are close, not exact.
- A small burst is strict (spikes are rejected quickly); a large burst tolerates spikes but lets them hit the backend
  all at once. Rule of thumb: burst at least the rate, often 1 to 2 times it.
- The `429` comes from API Gateway itself, so the backend never sees throttled requests (that is the protection). API
  Gateway's `429` does not include `Retry-After`.

### Q3. You need "2,000 requests per minute". How do you configure that in API Gateway, and what does it really give you?

**Interview answer:** API Gateway counts per second, so I set a rate of about 33.33 requests per second (2,000 / 60) and
a small burst such as 34 to 50. It approximates the limit with a token bucket rather than counting a fixed minute, and it
is one shared limit for all clients, not per user.

**Detailed explanation**

- Worst case per minute = burst + rate x 60 (with burst 50: about 2,050).
- Shared bucket: one heavy client can use the whole budget and every other user gets `429`.
- An exact per-client window ("2,000 per minute per IP") needs AWS WAF rate-based rules (windows of 1, 2, 5 or 10
  minutes) or an app-level limiter.
- REST API usage plans add quotas per API key, but per day, week or month, not per minute.

### Q4. Stage-level vs route-level throttling: what is the difference, and which did PrepHub need?

**Interview answer:** Stage-level (default route) throttling applies to every route in the stage that has no limit of
its own; route-level throttling gives one route its own bucket and overrides the default. To limit only the API, give
the API route its own limit and keep the default open, otherwise pages and static files are throttled too.

**Detailed explanation**

- PrepHub sends everything through the `$default` route to the web task, so a stage-wide limit also throttles HTML,
  JavaScript and CSS; a page load can take 10 to 20 requests, so users hit `429` quickly.
- Route `GET /api/v1/delivery/{proxy+}` matches all nine delivery endpoints; it is more specific than `$default`, so API
  Gateway picks it for those paths. It reuses the same integration (Cloud Map `web`), only the limit differs.
- All URLs under one route share that route's bucket: the limit is per route, not per URL and not per client.
- An account-level limit (10,000 per second by default, soft limit, burst 5,000) sits above every stage and route.

### Q5. Where should rate limiting live in a real system?

**Interview answer:** In layers: gateway throttling as a global ceiling that protects the backend, WAF rate-based rules
per IP at the edge to stop single abusive clients, and app-level limits per user or email for sensitive endpoints such
as login and password reset. Each layer stops something the others cannot.

**Detailed explanation**

- Gateway throttling: cheap and outside your code, but shared by everyone, so it protects capacity, not users.
- WAF: per IP or per header, counted over minutes; stops scrapers and one noisy client, not a botnet with many IPs.
- App level (Redis counters, sliding window or token bucket): the only layer that knows the account, so the only real
  defence against password guessing ("5 failed logins per email in 15 minutes"); returns `429` with `Retry-After`.
- Behind proxies the app sees the proxy's IP. Per-IP limits must read the client IP from `X-Forwarded-For` and set
  Express `trust proxy` to the right number of hops, otherwise every user shares one bucket (or clients can fake the
  header).
- Limits in several running copies of the app must use a shared store (Redis); in-memory counters only work for one
  instance.

### Q6. How do you load test a rate limit, and how do you read the result?

**Interview answer:** I use an open-model test (k6 constant arrival rate) that sends a fixed number of new requests per
second whatever the response time, run it above and below the limit, and compare `200` and `429` counts with the token
bucket math. A `429` is the expected result there, so it must not be counted as a failure; latency, `5xx` and timeouts
show whether the backend coped.

**Detailed explanation**

- Open model (constant arrival rate) behaves like real users, who keep arriving when the server slows down. A closed
  model (a fixed number of users in a loop) sends less when the server is slow and hides overload.
- `dropped_iterations`: requests k6 could not start on time because all virtual users were busy; a few at the start
  come from new TLS connections, many during the run mean the server (or the client machine) is too slow.
- Latency includes the network: from India to Sydney the minimum was about 360 ms, so server time is the difference.
- Throttled `429` responses are as slow as `200` responses when the gateway is far away, because the round trip remains.
- Test from close to the system (same region) when you want server numbers; test from where users are when you want
  user experience. Only load test systems you own.
