# AWS interview questions

The AWS questions full-stack and backend developers are commonly asked, grouped by topic. Each has a short answer to say
in an interview, then the detail behind it. Where PrepHub uses the service, the detail says how, so you can answer with
a real example ("in my project ...").

## Core and IAM

### Q1. What is the difference between a region, an availability zone and an edge location?

**Interview answer:** A region is a geographic area with its own independent set of AWS services (for example
ap-southeast-2, Sydney); an availability zone is one or more separate data centres inside a region with its own power
and network. Edge locations are smaller sites worldwide that CloudFront, Route 53 and WAF use to serve users close to
where they are.

**Detailed explanation**

- Most resources are regional (an ECS cluster, an RDS instance); some are zonal (a subnet, an EBS volume); some are
  global (IAM, CloudFront, Route 53).
- High availability means spreading across at least two AZs: subnets in several AZs, RDS Multi-AZ, ECS tasks spread
  across AZs.
- Region choice: latency to users, data residency laws, service availability and price.

### Q2. IAM user vs IAM role: when do you use each?

**Interview answer:** A user is a long-lived identity with permanent credentials (password or access keys), meant for a
person; a role has no permanent credentials and is assumed to get temporary ones. Applications, AWS services and CI
pipelines should always use roles, so no secret keys are stored anywhere.

**Detailed explanation**

- EC2 instance profiles, ECS task roles and Lambda execution roles hand the code temporary credentials automatically.
- People sign in through IAM Identity Center (SSO) and assume roles; IAM users with access keys are a last resort.
- Temporary credentials expire (usually 1 hour), so a leaked one is far less dangerous than a leaked access key.
- PrepHub: the CLI uses `aws login` (temporary role credentials); GitHub Actions uses OIDC to assume a deploy role.

### Q3. How does IAM decide whether a request is allowed?

**Interview answer:** Everything is denied by default; a request is allowed only if some policy explicitly allows it,
and an explicit deny anywhere always wins. Identity policies, resource policies, permission boundaries, SCPs and session
policies are all evaluated together.

**Detailed explanation**

- A policy statement has Effect, Action, Resource and optional Condition.
- Cross-account access needs both sides: the caller's identity policy and the resource's policy (or a role trust policy).
- Least privilege: specific actions on specific ARNs, with conditions (for example only from one VPC endpoint).
- Debugging: the error message names the missing action; the IAM policy simulator and CloudTrail show the evaluation.

### Q4. What is the difference between an ECS task role and a task execution role?

**Interview answer:** The execution role is used by ECS itself to start the task: pull the image from ECR, write logs to
CloudWatch and fetch secrets from SSM or Secrets Manager. The task role is used by your application code at run time,
for example to read from S3 or send to SQS.

**Detailed explanation**

- Mixing them up is a classic bug: secrets fail to load ("ResourceInitializationError") when the execution role lacks
  `ssm:GetParameters`, while app calls fail with AccessDenied when the task role lacks permissions.
- PrepHub: `ecsTaskExecutionRole` has the managed ECS policy plus `ssm:GetParameters` on `/prephub/*`; the API needs no
  task role yet because it calls no AWS services.

### Q5. How do you secure a new AWS account?

**Interview answer:** Lock the root user (MFA, no access keys, never used day to day), work through roles with temporary
credentials, and turn on CloudTrail, budgets and billing alerts before creating anything. In a company, use AWS
Organizations with separate accounts per environment and guardrails (SCPs).

**Detailed explanation**

- Enable GuardDuty and Security Hub for threat detection and posture checks.
- Block public access on S3 at the account level.
- Keep secrets in Secrets Manager or Parameter Store, never in code or images.

## Networking

### Q6. Explain a VPC: subnets, route tables, internet gateway and NAT gateway.

**Interview answer:** A VPC is your private network in a region with a CIDR range, split into subnets that each live in
one AZ. A subnet is public if its route table sends 0.0.0.0/0 to an internet gateway; private subnets reach the internet
only outbound, through a NAT gateway in a public subnet.

**Detailed explanation**

- Typical layout: public subnets for load balancers and NAT, private subnets for apps, isolated subnets for databases.
- NAT gateways cost money per hour and per GB (about $32 a month each before traffic); VPC endpoints (S3, ECR, SSM) let
  private subnets reach AWS services without NAT.
- PrepHub uses the default VPC's public subnets with public IPs on tasks to avoid NAT cost; production would put tasks
  in private subnets.

### Q7. Security group vs network ACL?

**Interview answer:** A security group is a stateful firewall on a network interface with allow rules only; return
traffic is allowed automatically. A network ACL is a stateless firewall on a subnet with allow and deny rules, so return
traffic must be allowed explicitly.

**Detailed explanation**

- Security groups can reference other security groups as the source ("allow 5432 from the app group"), which follows
  instances and tasks whatever their IPs. PrepHub: RDS allows 5432 only from `prephub-app`.
- NACLs are evaluated in rule-number order and are useful for blocking an IP range at the subnet level.
- Most teams rely on security groups and leave NACLs open.

### Q8. Your ECS task cannot connect to RDS. How do you troubleshoot?

**Interview answer:** I check the network path first: both in the same VPC, the RDS security group allows the port from
the task's security group, and the route tables and NACLs allow it. Then DNS (the endpoint resolves), credentials and
SSL settings, using the task logs for the exact error.

**Detailed explanation**

- Timeout means network (security group, routing, wrong VPC, public access off while connecting from outside).
- "Connection refused" means something answered but nothing listens on that port.
- "Authentication failed" means the network is fine and the user, password or database name is wrong (PrepHub's first
  migrate run failed with Prisma `P1000` because the password in `DATABASE_URL` did not match).
- Tools: VPC Reachability Analyzer, ECS Exec into the container, CloudWatch logs.

### Q9. ALB vs NLB vs API Gateway?

**Interview answer:** An ALB works at layer 7 (HTTP): path and host routing, health checks, WAF and Cognito auth. An NLB
works at layer 4 (TCP/UDP) with very high throughput, static IPs and the client IP preserved; API Gateway is a managed
API front door with throttling, auth, API keys and pay-per-request pricing.

**Detailed explanation**

- ALB/NLB cost per hour plus capacity units; API Gateway costs per request, so it is cheaper at low traffic and more
  expensive at high traffic.
- API Gateway has a 29 to 30 second integration timeout and a 10 MB payload limit; load balancers do not.
- Common pattern: API Gateway in front, private integration through a VPC link to an internal ALB or NLB.
- PrepHub: HTTP API with a VPC link to the Cloud Map `web` service (no load balancer, to save cost).

## Compute and containers

### Q10. EC2 vs ECS vs EKS vs Lambda: how do you choose?

**Interview answer:** Lambda for event-driven or spiky work that finishes within 15 minutes and where you want zero
servers; ECS on Fargate for long-running containers without managing servers; EKS when the team already uses Kubernetes
or needs its ecosystem. EC2 when you need full control of the machine, special hardware or the lowest price for steady
load.

**Detailed explanation**

- Lambda: pay per request and duration, cold starts, 15 minute limit, scales to thousands quickly.
- ECS: AWS-native orchestration, simpler than Kubernetes, no control plane fee.
- EKS: about $73 a month per cluster plus nodes; portable Kubernetes skills and tooling.
- PrepHub runs two always-on services (Next.js and Express), so ECS on Fargate.

### Q11. Explain ECS: cluster, task definition, task and service.

**Interview answer:** A task definition is the blueprint (image, CPU, memory, ports, environment, secrets, logs); a task
is one running copy of it; a service keeps a desired number of tasks running, replaces failed ones and handles rolling
deployments. A cluster is the logical group they run in, on Fargate or on EC2 instances.

**Detailed explanation**

- Task definitions are versioned (revisions); a deployment points the service at a new revision.
- A one-off job (database migration) is a standalone task, not a service. PrepHub runs `prephub-migrate` this way.
- Services integrate with load balancers or Cloud Map, and with auto scaling.

### Q12. Fargate vs EC2 launch type?

**Interview answer:** Fargate runs each task on AWS-managed capacity, so there are no servers to patch or scale, and you
pay for the task's CPU and memory. The EC2 launch type runs tasks on your own instances, which is cheaper for large
steady workloads and needed for GPUs, daemons or host-level access.

**Detailed explanation**

- Fargate on ARM64 (Graviton) is about 20% cheaper than x86 for the same size.
- Fargate Spot is cheaper still for interruptible work.
- EC2 launch type means managing AMIs, patching and cluster capacity (capacity providers help).

### Q13. How does a rolling deployment work in ECS, and how do you roll back?

**Interview answer:** ECS starts new tasks with the new revision, waits for them to be healthy, then stops old ones, within
the minimum and maximum healthy percent limits. The deployment circuit breaker detects tasks that keep failing and rolls
back automatically; manually you update the service to the previous revision.

**Detailed explanation**

- Minimum 100% / maximum 200% means full capacity throughout, at the cost of temporarily double the tasks.
- Old and new versions run side by side for a while, so API and database changes must be backward compatible.
- Blue/green (CodeDeploy or ECS native blue/green) switches traffic all at once and allows instant rollback.

### Q14. Your ECS task keeps restarting. How do you find out why?

**Interview answer:** I look at the stopped task's "stopped reason" and exit code, then the container logs in CloudWatch.
The usual causes are a failing health check, the app crashing on startup (missing environment variable, cannot reach the
database), running out of memory, or the image failing to pull.

**Detailed explanation**

- Exit code 137 often means killed for memory (OOM); 143 means stopped by ECS (SIGTERM), for example after failed health
  checks; 1 is an app error.
- "CannotPullContainerError": wrong image tag, no ECR permission, or no route to ECR (no public IP or NAT).
- "ResourceInitializationError": secrets could not be fetched (execution role or parameter name).
- Real PrepHub example: the Next.js container passed startup but failed its health check because Fargate set
  `HOSTNAME` to the task's own name, so the server listened only on the task IP and the check on `localhost` failed;
  setting `HOSTNAME=0.0.0.0` fixed it.

### Q15. How do containers in ECS find and talk to each other?

**Interview answer:** Through service discovery or a load balancer: Cloud Map registers each task's IP under a DNS name,
ECS Service Connect adds a managed proxy with retries and metrics, and an internal load balancer gives one stable
address with health checks. Security groups must allow the traffic between them.

**Detailed explanation**

- Task IPs change on every deployment, so never hard-code them.
- Cloud Map DNS is cheap and simple but clients may cache a dead IP for the TTL.
- PrepHub: the web task calls `http://api.prephub.local:5001` (Cloud Map A record). The API's Cloud Map service first had
  only an SRV record, which Node's `fetch` cannot use, and record types cannot be changed, so it was recreated.

### Q16. What is a Lambda cold start and how do you reduce it?

**Interview answer:** A cold start is the extra delay when Lambda creates a new execution environment: download the code,
start the runtime and run the initialisation code. You reduce it with smaller packages, less work at init, provisioned
concurrency or SnapStart, and by keeping the function out of a VPC unless it needs one.

**Detailed explanation**

- Warm environments are reused, so put SDK clients and database connections outside the handler.
- Many Lambdas opening database connections can exhaust a database; use RDS Proxy.
- Concurrency limits (account and reserved) cause throttling (429) under bursts.

## Storage and databases

### Q17. How do you let users upload files to S3 securely?

**Interview answer:** The backend checks the user and returns a pre-signed URL; the browser uploads directly to S3 with
it, so the file never passes through the server and the bucket stays private. The URL expires quickly and is limited to
one key and one operation.

**Detailed explanation**

- Set content type and size limits (pre-signed POST policies support size conditions).
- Block public access on the bucket; serve files through CloudFront with Origin Access Control.
- Process uploads asynchronously with S3 event notifications to Lambda or SQS (virus scan, thumbnails).

### Q18. S3 storage classes and lifecycle rules?

**Interview answer:** Standard for frequently used data, Standard-IA and One Zone-IA for infrequent access, Glacier
classes for archives, and Intelligent-Tiering when the access pattern is unknown. Lifecycle rules move objects between
classes or delete them automatically after a number of days.

**Detailed explanation**

- Infrequent and archive classes have retrieval fees and minimum storage durations.
- Versioning protects against overwrites and deletes; lifecycle rules can expire old versions.
- ECR has its own lifecycle policies (for example keep the last 20 images).

### Q19. RDS Multi-AZ vs read replicas?

**Interview answer:** Multi-AZ keeps a synchronous standby in another AZ for high availability: automatic failover in
about a minute, but the standby does not serve reads (in the classic setup). Read replicas copy asynchronously and serve
read traffic to scale reads; they can be promoted but are not automatic failover.

**Detailed explanation**

- Multi-AZ cluster deployments (two readable standbys) blur this line for MySQL and PostgreSQL.
- Replica lag means reads may be slightly stale.
- Aurora: storage replicated across three AZs, up to 15 replicas, faster failover.

### Q20. How do you handle database migrations in a containerised deployment?

**Interview answer:** Run migrations as a separate one-off job before the new application version, and stop the deploy if
it fails. Keep migrations backward compatible (expand and contract), because old and new versions run side by side
during a rolling update.

**Detailed explanation**

- Expand and contract: add the new column, deploy code that writes both, backfill, switch reads, then drop the old
  column in a later release.
- Do not run migrations on app startup when several tasks start at once; they race.
- PrepHub: the `migrate` image (Dockerfile `tools` stage) runs `prisma migrate deploy` as an ECS task; exit code 0 means
  continue.

### Q21. RDS vs DynamoDB: when would you use each?

**Interview answer:** RDS when you need relational data, joins, transactions across tables and flexible queries;
DynamoDB when access patterns are known in advance and you need predictable single-digit millisecond latency at any
scale with no servers to manage. DynamoDB data is modelled around its queries, not normalised.

**Detailed explanation**

- DynamoDB: partition key (and sort key) design decides performance; hot partitions are the classic problem.
- On-demand vs provisioned capacity; global tables for multi-region.
- RDS: vertical scaling plus read replicas; connection limits matter for serverless clients.

## Edge, APIs and protection

### Q22. How does CloudFront work, and how do you serve a private S3 bucket through it?

**Interview answer:** CloudFront is a CDN: users hit the nearest edge location, which serves from its cache or fetches
from the origin (S3, ALB, API Gateway) and caches it per the cache policy. For a private bucket, Origin Access Control
lets only that distribution read the bucket, through a bucket policy.

**Detailed explanation**

- Cache key: path plus selected headers, cookies and query strings; fewer in the key means more cache hits.
- Invalidations remove cached objects; versioned file names (hashes) avoid them.
- Also gives HTTPS with ACM certificates (issued in us-east-1 for CloudFront), compression, WAF and Shield.

### Q23. What is API Gateway, and what types are there?

**Interview answer:** A managed front door for APIs: it terminates HTTPS, routes requests to Lambda or HTTP backends, and
handles throttling, auth, CORS and logging without servers. HTTP APIs are cheaper and simpler, REST APIs add API keys,
usage plans, caching, request validation and WAF, and WebSocket APIs keep two-way connections open.

**Detailed explanation**

- Private integrations use a VPC link to reach services inside a VPC.
- Limits: about 29 to 30 seconds per request, 10 MB payload.
- PrepHub: an HTTP API gives the site a stable HTTPS URL, which the `Secure` auth cookies need.

### Q24. How do you implement rate limiting on AWS?

**Interview answer:** In layers: API Gateway throttling (a token bucket with rate and burst) as a global ceiling that
protects the backend, WAF rate-based rules to block single IPs that send too much, and application limits per user or
per email for login and password reset. Each layer catches something the others miss.

**Detailed explanation**

- API Gateway limits are per stage or route and shared by all clients, so one client can use up everyone's budget.
- WAF counts per IP (or per header) over 1 to 10 minute windows.
- App limits use a shared store such as Redis (ElastiCache), so all instances count together, and return 429 with
  `Retry-After`.
- PrepHub measured it with k6: 100 requests per second against rate 20 / burst 50 gave about 675 successes and 2,280
  `429` responses in 30 seconds.

### Q25. What does AWS WAF protect against, and where can you attach it?

**Interview answer:** WAF inspects HTTP requests and blocks common attacks such as SQL injection and XSS, known bad
inputs, bad-reputation IPs, bots and request floods per IP, using managed and custom rules. It attaches to CloudFront,
ALB, API Gateway REST APIs, AppSync, Cognito and App Runner, not to HTTP APIs.

**Detailed explanation**

- Start rules in Count mode, check the logs for false positives, then switch to Block.
- Priced per web ACL, per rule and per million requests.
- Shield Standard (free) covers network-level DDoS; Shield Advanced adds DDoS response help and cost protection.

### Q26. How do you handle CORS, and how do you avoid it?

**Interview answer:** CORS is the browser's rule that a page may call another origin only if that origin's response says
it is allowed (`Access-Control-Allow-Origin`), with a preflight `OPTIONS` request for non-simple calls. You avoid it by
serving the frontend and API from the same origin, for example through a reverse proxy or CloudFront path routing.

**Detailed explanation**

- With cookies, the allowed origin cannot be `*` and `Access-Control-Allow-Credentials` must be true.
- Configure CORS in one place (API Gateway or the app), not both, or headers get duplicated.
- PrepHub avoids it: the browser calls the web app's own `/api/*`, which Next.js rewrites to the API.

## Security and secrets

### Q27. How do you manage secrets for applications on AWS?

**Interview answer:** Store them in Secrets Manager or SSM Parameter Store (SecureString, encrypted with KMS) and inject
them at run time, for example as ECS `secrets` with `valueFrom`, so they never appear in code, images or task
definitions. Access is controlled with IAM and every read is logged in CloudTrail.

**Detailed explanation**

- Secrets Manager adds automatic rotation and cross-account sharing, at a cost per secret per month; Parameter Store
  standard parameters are free.
- Never bake secrets into Docker images (anyone with the image can read the layers).
- PrepHub stores `DATABASE_URL`, `ACCESS_TOKEN_SECRET` and the Google OAuth values in Parameter Store under
  `/prephub/*`.

### Q28. Encryption at rest and in transit on AWS?

**Interview answer:** At rest, services like S3, EBS and RDS encrypt with KMS keys (AWS-managed or your own customer
managed keys); in transit, use TLS everywhere, with certificates from ACM on load balancers, CloudFront and API Gateway.
Customer managed keys give you control of key policies, rotation and auditing.

**Detailed explanation**

- KMS uses envelope encryption: data keys encrypt the data, the KMS key encrypts the data keys.
- RDS encryption must be chosen at creation (or by snapshot, copy encrypted, restore).
- Enforce TLS to RDS with the `rds.force_ssl` parameter; S3 bucket policies can deny non-TLS requests.

## Deployment and operations

### Q29. Describe a CI/CD pipeline that deploys to ECS.

**Interview answer:** On a push to main the pipeline runs tests, builds the Docker image, tags it with the commit SHA and
pushes it to ECR, registers a new task definition revision with that image, updates the service and waits until it is
stable. It authenticates to AWS with OIDC, so no long-lived keys are stored in the CI system.

**Detailed explanation**

- Run database migrations as a separate step before the deploy and stop if they fail.
- Immutable tags (commit SHA) make every running task traceable and rollbacks reliable.
- Promote the same image through environments (dev, staging, prod) instead of rebuilding.
- PrepHub: GitHub Actions workflows `deploy-api.yml` and `deploy-web.yml`.

### Q30. What is infrastructure as code, and which tools have you used?

**Interview answer:** Defining infrastructure in version-controlled files instead of clicking in the console, so
environments are reproducible, reviewed and easy to rebuild. On AWS that is CloudFormation, CDK (code that generates
CloudFormation) or Terraform.

**Detailed explanation**

- Benefits: code review, drift detection, identical staging and production, disaster recovery.
- Terraform keeps state (store it remotely with locking); CloudFormation keeps state in AWS.
- The console still hides options the API has (Cloud Map record types cannot be added in the console), another reason
  to automate.

### Q31. How do you monitor an application on AWS?

**Interview answer:** CloudWatch Logs for application logs, CloudWatch metrics and alarms for health (CPU, memory, error
rate, latency), and X-Ray or OpenTelemetry tracing to follow a request across services. Alarms notify through SNS to
email, Slack or on-call.

**Detailed explanation**

- Structured JSON logs make CloudWatch Logs Insights queries easy.
- Alarm on symptoms users feel (5xx rate, p99 latency) rather than only causes (CPU).
- Set log retention; logs are billed per GB stored.
- CloudTrail answers "who changed what" for API calls in the account.

### Q32. How do you scale an ECS service automatically?

**Interview answer:** Service auto scaling adjusts the desired task count with target tracking (for example keep average
CPU at 60% or requests per target at a value), step scaling on alarms, or scheduled scaling. The tasks must be
stateless and the database must cope with more connections.

**Detailed explanation**

- Set minimum and maximum task counts; scale out fast, scale in slowly.
- ALB request count per target is often a better signal than CPU for web apps.
- Load test (for example with k6) to find the limit per task before trusting the numbers.

## Architecture and scenarios

### Q33. How would you design a highly available web application on AWS?

**Interview answer:** Run stateless app containers in at least two AZs behind a load balancer or API Gateway, use a
Multi-AZ database, store files in S3 and serve static content through CloudFront. Add auto scaling, health checks,
backups and monitoring with alarms.

**Detailed explanation**

- Keep sessions out of the server (JWT in cookies or Redis), so any instance can serve any request.
- Cache with ElastiCache and CloudFront to reduce database load.
- Decouple slow work with SQS queues and workers.
- Define RTO and RPO; test restores, not only backups.

### Q34. Your application suddenly becomes slow. How do you investigate?

**Interview answer:** I find where the time goes: compare metrics for each layer (load balancer or gateway latency, app CPU
and memory, database CPU, connections and slow queries) and look at traces for slow requests. Then I check what changed
recently: a deployment, traffic spike, data growth or a dependency.

**Detailed explanation**

- 5xx with high latency often means saturation: too few tasks, database connections exhausted, or throttling.
- RDS Performance Insights shows the queries taking the time; missing indexes are a common cause.
- Network latency counts too: PrepHub's minimum response from India to Sydney was about 360 ms before any server work.

### Q35. How do you reduce AWS costs?

**Interview answer:** Right-size and turn off what is idle, use Savings Plans or Reserved Instances for steady load and
Spot for interruptible work, and pick cheaper options such as Graviton (ARM64). Watch data transfer and NAT gateway
costs, and set budgets and anomaly alerts so surprises are caught early.

**Detailed explanation**

- Cost Explorer and tags per project or team show where money goes.
- Lifecycle rules for S3 and ECR, log retention in CloudWatch.
- VPC endpoints instead of NAT for AWS service traffic.
- Stop non-production databases and services outside working hours.

### Q36. What happens when a user types your site's URL until the page appears (on AWS)?

**Interview answer:** DNS (Route 53) resolves the name to CloudFront or the load balancer, the browser opens a TLS
connection, and CloudFront serves cached content or forwards to the origin; the load balancer or API Gateway routes the
request to a healthy container, which may call the database or cache and returns HTML. The browser then loads the
JavaScript, CSS and data calls the same way.

**Detailed explanation**

- PrepHub path: browser → API Gateway (TLS, throttling, `$default` route) → VPC link → Cloud Map → Next.js task → `/api`
  rewrite → Express task → RDS.
- Each hop adds latency and is a place to cache, secure or monitor.
