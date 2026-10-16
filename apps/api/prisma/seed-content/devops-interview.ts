import { iq, interviewSection } from "./interview.js";
import type { CategoryDef } from "./types.js";

/** Senior deep dives for Docker, Git, CI/CD, AWS and Redis (Docker, git and Redis behaviour was run; the workflow file was parsed). */
export const devopsInterview: CategoryDef[] = [
  {
    slug: "docker-configs",
    name: "Docker & Environment Configs",
    description: "",
    sections: [
      interviewSection("Docker questions with practical answers.", [
        iq("Senior deep dives", "docker-image-vs-container-dockerfile-compose", "Docker: image vs container? Write a Dockerfile and a compose file", "An image is a read-only template; a container is a running instance. A multi-stage Dockerfile builds small images and compose runs several services together.", "MEDIUM", ["Docker", "Dockerfile", "Docker Compose"],
`A Docker image is an immutable, layered template containing the app, its runtime and dependencies; a container is a running (or stopped) instance of an image with its own writable layer, process and network. I write multi-stage Dockerfiles that copy dependency manifests first for layer caching, run as a non-root user and ship only the built output, and I use Docker Compose to run the app with its database and other services locally.`,
`**Image vs container**
| | Image | Container |
|---|---|---|
| What | A **read-only, layered template** (filesystem plus metadata) | A **running instance** of an image |
| Analogy | Class, or an installer | Object, or a running process |
| State | Immutable | Has a writable layer; changes vanish when the container is removed unless a **volume** is used |
| Created by | §docker build§ (or pulled from a registry) | §docker run§ / §docker compose up§ |
| Many from one? | One image | **Many containers** from the same image |
Containers share the host kernel (unlike virtual machines), so they start in seconds and use less memory; isolation comes from namespaces and cgroups.

**A production-style multi-stage Dockerfile (linted with BuildKit: no warnings)**
§§§dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
# copy the manifests first: this layer stays cached until the dependencies change
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN yarn build

# final image: no dev tools and no source code
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/dist ./dist
COPY --from=build --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/package.json ./
# never run as root
USER app
EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:5001/health || exit 1
CMD ["node", "dist/server.js"]
§§§
**Best practices**
- **Multi-stage builds** keep the runtime image small and free of build tools; prefer slim or alpine bases (and pin versions or digests).
- **Order layers from least to most frequently changing** (manifests, install, then source) to use the build cache.
- A **§.dockerignore§** (§node_modules§, §.git§, §.env§, logs) keeps the context small and secrets out.
- **Non-root user**, minimal packages, **one process per container**, a **HEALTHCHECK**, and **exec-form** §CMD ["node", ...]§ so signals (SIGTERM) reach Node for graceful shutdown.
- **No secrets in images or build args**: inject at runtime (env vars, secrets manager).
- Use §npm ci§ / §yarn --frozen-lockfile§ for reproducible installs; scan images (Trivy, Docker Scout).
- Know **§ENTRYPOINT§ vs §CMD§**, **§COPY§ vs §ADD§** (prefer COPY), **§ARG§ (build time) vs §ENV§ (runtime)**.

**Docker Compose (validated with §docker compose config§)**
§§§yaml
services:
  api:
    build: .
    ports: ["5001:5001"]
    environment:
      DATABASE_URL: postgresql://app:secret@db:5432/app
    depends_on:
      db:
        condition: service_healthy              # wait until Postgres accepts connections
  db:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: secret, POSTGRES_DB: app }
    volumes: [pgdata:/var/lib/postgresql/data]  # data survives container removal
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10
volumes:
  pgdata:
§§§
- Services reach each other by **service name** (§db§) on a default network. **Ports** map host to container; **volumes** persist data; **env files** hold configuration; **profiles** switch optional services on.
- Compose is for **local development and small deployments**; production usually runs on ECS, Kubernetes or similar with images from a registry (ECR).

**Everyday commands**
§§§bash
docker build -t my-api:1.0 .         docker run -d -p 5001:5001 --name api my-api:1.0
docker ps -a        docker logs -f api        docker exec -it api sh        docker stop api && docker rm api
docker compose up -d        docker compose logs -f api        docker compose down -v
§§§

**Real-time example**
The API and web app are built into separate images by the CI pipeline, tagged with the Git commit SHA, pushed to **ECR**, and deployed to **ECS Fargate**; locally, §docker compose up§ starts PostgreSQL (and Redis) so a new developer is running in minutes. PrepHub's own database runs as a Postgres container shared with other projects.

**Common mistakes**
- Running as root; baking secrets or the §.env§ file into the image.
- Copying the whole source before installing dependencies (cache busted on every change).
- Using §latest§ tags in production.
- Storing data inside a container without a volume.
- Using shell-form §CMD§ so Node never receives SIGTERM.

**One-line answer:** an image is the immutable template, a container is a running instance; build small, cached, non-root multi-stage images and use compose for multi-service environments.`,
          ["Why copy package.json before the source?", "What is a multi-stage build and why use it?", "How do containers differ from virtual machines?", "How do you persist database data with Docker?", "ENTRYPOINT vs CMD, ARG vs ENV?"], ["image-vs-container", "dockerfile-best-practices", "docker-compose"]),
        iq("Senior deep dives", "git-merge-vs-rebase-resolve-conflicts", "Git: merge vs rebase, and how do you resolve conflicts?", "Merge joins histories with a merge commit; rebase replays your commits on top of another branch for a linear history.", "MEDIUM", ["Git", "Merge", "Rebase"],
`Merge combines two branches by creating a merge commit that preserves the real history, while rebase moves your branch's commits onto the tip of another branch, rewriting them into a straight line. I rebase my own local feature branches to keep a clean history and merge shared branches, and I never rebase commits that others already pulled; conflicts are resolved by editing the marked files, staging them and continuing.`,
`**The same situation, two results (real output)**
Starting point: §main§ has commit M1 and §feature§ has F1 and F2, both branched from A.
§§§text
* F2   * M1            (diverged)
* F1   |
 \\   /
   A
§§§
**Merge** (§git switch main && git merge feature§):
§§§text
*   Merge branch 'feature'         <- a new merge commit with two parents
|\\
| * F2: feature commit 2
| * F1: feature commit 1
* | M1: main commit
|/
* A: initial
§§§
**Rebase then fast-forward** (§git switch feature && git rebase main && git switch main && git merge --ff-only feature§):
§§§text
* F2: feature commit 2             <- same changes, NEW commit ids (rewritten)
* F1: feature commit 1
* M1: main commit
* A: initial
§§§
In the test the commit ids of F1 and F2 changed after the rebase (§d755643§ became §7b6cfc0§), because rebase creates new commits.

**Comparison**
| | Merge | Rebase |
|---|---|---|
| History | **Non-linear**, true record with merge commits | **Linear** and tidy |
| Rewrites commits | **No** | **Yes** (new ids) |
| Safe on shared branches | **Yes** | **No** (rewrites history others may have) |
| Conflicts | Resolve once | May resolve per replayed commit |
| Undo | §git revert -m 1 <merge>§ | Harder (§git reflog§) |
| Best for | Integrating shared or long-lived branches, preserving context | Updating your private feature branch, cleaning up before a PR |
- **Golden rule: never rebase commits that exist on a shared remote branch** (unless everyone agrees). Force-pushing rewritten history breaks collaborators; use §git push --force-with-lease§ on your own branch only.
- **Squash merge** (GitHub) turns a PR into one commit on main: simple history, loses individual commits.
- **§git pull --rebase§** avoids pointless merge commits when updating.
- **Interactive rebase** (§git rebase -i§) squashes, rewords and reorders local commits before opening a PR.

**Resolving a conflict (real output)**
Two branches changed the same line (§price = 20§ on one, §price = 30§ on the other):
§§§text
$ git merge a
CONFLICT (content): Merge conflict in c.txt
Automatic merge failed; fix conflicts and then commit the result.

c.txt:
<<<<<<< HEAD
price = 30
=======
price = 20
>>>>>>> a
§§§
Steps:
1. **Understand** both sides: §git status§, §git diff§, §git log --merge§ (or ask the author).
2. **Edit** the file: keep one side or combine, **delete the markers** (§<<<<<<<§, §=======§, §>>>>>>>§).
3. **Stage** (§git add c.txt§), then §git commit§ (merge) or §git rebase --continue§ (rebase).
4. **Build and test** before pushing.
5. Bail out any time: §git merge --abort§ or §git rebase --abort§ (the test returned to the previous tip cleanly).
- Tools: a merge tool (§git mergetool§, VS Code), **§git rerere§** remembers resolutions, and **small, frequent merges** (keeping branches short-lived) avoid most conflicts.

**Other commands interviewers ask about**
- **§git reset§** (move the branch, §--soft§, §--mixed§, §--hard§) vs **§git revert§** (a new commit that undoes an earlier one; safe on shared branches).
- **§git cherry-pick§** (apply one commit), **§git stash§**, **§git bisect§** (find the commit that broke something), **§git reflog§** (recover "lost" commits).
- **Fetch vs pull:** fetch only downloads; pull is fetch plus merge or rebase.

**Real-time example**
A developer's feature branch is a week behind §main§. They run §git fetch§ and §git rebase origin/main§, resolve one conflict, force-push with lease to their own branch, and the PR shows a clean linear set of commits; the team merges it with a squash.

**Common mistakes**
- Rebasing a shared branch and force-pushing over others' work.
- Resolving conflicts by blindly taking "ours" or "theirs".
- Leaving conflict markers in the code.
- Not testing after a conflict resolution.
- Using §reset --hard§ on work that was not committed or pushed.

**One-line answer:** merge preserves history with a merge commit; rebase rewrites your commits into a line (never on shared branches); resolve conflicts by editing, staging and continuing, then testing.`,
          ["When would you choose rebase over merge?", "Why is rebasing a shared branch dangerous?", "What is the difference between revert and reset?", "How do you recover a commit you lost?", "What does git pull --rebase do?"], ["ci-cd-pipeline-for-a-full-stack-app"]),
        iq("Senior deep dives", "ci-cd-pipeline-for-a-full-stack-app", "What is CI/CD, and how would you set it up for a full-stack app?", "CI runs checks on every change; CD delivers passing builds to environments automatically or with an approval.", "MEDIUM", ["CI/CD", "GitHub Actions", "DevOps"],
`Continuous Integration runs automated checks (install, type-check, lint, tests, build) on every pull request so problems are found early, and Continuous Delivery or Deployment builds a versioned artifact (a Docker image) and releases it to staging and production, ideally automatically with a manual approval for production. For a full-stack app I would use GitHub Actions to test and build, push the image to a registry, deploy to the platform (ECS, Vercel), and keep the ability to roll back.`,
`**Definitions**
- **CI (continuous integration):** merge small changes often; every push or PR triggers an automated build and test run, giving fast feedback and a green main branch.
- **Continuous delivery:** every passing change is **deployable** at the push of a button. **Continuous deployment:** it deploys **automatically**.
- **Pipeline:** an ordered set of **stages and jobs** (build, test, scan, package, deploy, verify).

**A pipeline for a full-stack app (workflow parsed and validated as YAML)**
§§§yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true                     # a newer push cancels the older run

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_USER: app, POSTGRES_PASSWORD: secret, POSTGRES_DB: app_test }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U app" --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgresql://app:secret@localhost:5432/app_test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: yarn }
      - run: yarn install --frozen-lockfile
      - run: yarn typecheck
      - run: yarn lint
      - run: yarn test
      - run: yarn build

  deploy:
    needs: test                                 # only after tests pass
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      id-token: write                           # OIDC: no long-lived AWS keys stored in GitHub
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy
          aws-region: us-east-1
      - id: ecr
        uses: aws-actions/amazon-ecr-login@v2
      - run: |
          IMAGE=\${{ steps.ecr.outputs.registry }}/my-api:\${{ github.sha }}
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
      - run: aws ecs update-service --cluster prod --service api --force-new-deployment
§§§
(The file parses as valid YAML with two jobs, §test§ then §deploy§; the account id and role are placeholders.)

**What a good pipeline contains**
| Stage | Content |
|---|---|
| **Build** | Install with a frozen lockfile, cache dependencies, compile, build the image |
| **Verify** | Type-check, lint, unit and integration tests (a Postgres service container), E2E tests (Playwright), coverage |
| **Security** | Dependency audit (§yarn audit§, Dependabot), image scan (Trivy), secret scanning, SAST |
| **Package** | One **immutable, versioned artifact** (image tagged with the commit SHA), pushed to ECR |
| **Deploy** | Staging first, **manual approval** (GitHub Environments) for production, **rolling or blue/green** deployment with health checks |
| **Verify and observe** | Smoke tests, monitoring, alerts, **fast rollback** (redeploy the previous image tag) |

**Practices that matter**
- **Build once, deploy the same artifact** to every environment; configuration comes from environment variables or a secret manager, never from the image.
- **Branch protection:** required status checks and reviews on §main§.
- **Secrets:** GitHub Secrets or OIDC federation to AWS (short-lived credentials), never in the repo or logs.
- **Database migrations** run as a controlled step (§prisma migrate deploy§), written to be **backward compatible** (expand, then contract) so a rollback is possible.
- **Monorepo:** path filters (§paths: apps/api/**§) so only the changed app builds and deploys; caches for speed; the apps stay independent.
- **Feature flags** decouple deploy from release; **canary** releases limit the blast radius.
- **Frontend options:** Vercel or Amplify deploy from Git automatically with preview URLs per PR; self-hosted builds run in a container on ECS.

**Tools**
GitHub Actions, GitLab CI, Jenkins, Azure DevOps, CircleCI, AWS CodePipeline and CodeBuild (the AWS-native route), plus Docker, Terraform or CDK for infrastructure as code.

**Real-time example**
On a pull request: type-check, lint, tests with a Postgres service, build, and a preview deployment. On merge to main: build the image, tag it with the SHA, push to ECR, update the ECS service, wait for health checks, run a smoke test, and notify the team; if the health check fails the service rolls back to the previous task definition.

**Common mistakes**
- Slow pipelines with no caching or parallel jobs.
- Flaky tests ignored or retried blindly.
- Rebuilding different artifacts per environment.
- Long-lived cloud keys in CI secrets.
- Deploying without a rollback plan or migration strategy.

**One-line answer:** CI tests and builds every change; CD ships one versioned artifact through environments with approvals, health checks and fast rollback.`,
          ["What is the difference between continuous delivery and continuous deployment?", "Why build the artifact once and promote it?", "How do you handle database migrations in a pipeline?", "How do you avoid storing cloud keys in CI?", "How would you speed up a slow pipeline?"], ["docker-image-vs-container-dockerfile-compose", "git-merge-vs-rebase-resolve-conflicts"]),
      ]),
    ],
  },
  {
    slug: "aws-queues-cron",
    name: "AWS, Queues & Cron Jobs",
    description: "",
    sections: [
      interviewSection("AWS services you are expected to know.", [
        iq("Senior deep dives", "manage-environment-configuration-and-secrets", "How do you manage environment configuration and secrets across dev, staging and production?", "Build one artifact, inject configuration at runtime from environment variables or a secrets manager, validate it at startup, and keep secrets out of the repository and images.", "MEDIUM", ["Configuration", "Secrets", "DevOps", "CI/CD", "Twelve-factor"],
`I build the artifact once and inject configuration at runtime: plain settings as environment variables per environment, and secrets from a secrets manager (AWS Secrets Manager or SSM Parameter Store), never from the repository or the image. The app validates its configuration at startup and refuses to run with a missing or unsafe value, so a bad deploy fails fast instead of failing in production.`,
`**The rules (twelve-factor style)**
1. **One build, many environments:** the same Docker image goes to staging and production; only the configuration differs.
2. **Config in the environment**, not in code or committed files.
3. **Secrets are not config files:** a secrets manager, injected at runtime, rotated, with access limited by IAM role.
4. **Validate at startup:** fail fast with a clear message.
5. **Parity:** keep dev, staging and production as similar as possible; differences are values, not code paths.

**What goes where**
| Kind | Example | Where |
|---|---|---|
| Plain settings | §PORT§, §LOG_LEVEL§, §WEB_URL§, §CORS_ORIGINS§ | Environment variables per environment (task definition, Helm values, CI variables) |
| Secrets | §DATABASE_URL§ with password, §ACCESS_TOKEN_SECRET§, API keys | Secrets manager or encrypted CI secrets, injected as env vars at start |
| Feature flags | New checkout on or off | A flag service or config, changeable without a deploy |
| Local development | A developer's own values | §.env§ (git-ignored) plus a committed §.env.example§ with names and safe defaults |
| Build-time values | §NEXT_PUBLIC_*§ in a front end | Baked into the bundle at build: no secrets here, and a build per environment may be needed |

**Validate at startup (PrepHub's env schema, run)**
§§§ts
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url().startsWith("postgresql://"),
  ACCESS_TOKEN_SECRET: z.string().min(32, "must be at least 32 characters"),
  EMAIL_PROVIDER: z.enum(["log"]).default("log"),
}).superRefine((env, ctx) => {
  if (env.NODE_ENV === "production" && env.EMAIL_PROVIDER === "log")
    ctx.addIssue({ code: "custom", path: ["EMAIL_PROVIDER"], message: "the log email provider must not be used in production" });
});
§§§
Started with §NODE_ENV=production§ and a short secret, the API refused to boot and printed: §ACCESS_TOKEN_SECRET: must be at least 32 characters§ and §EMAIL_PROVIDER: the log email provider must not be used in production§.

**Pipeline view**
§§§text
commit -> CI: test, lint, build image (tag = git sha) -> push to registry
       -> deploy to staging: same image + staging config and secrets
       -> smoke tests -> promote the SAME image to production with production config
§§§
- CI authenticates to the cloud with **OIDC** (short-lived credentials), not long-lived keys.
- Secrets are masked in logs; production secrets are only readable by the production role.
- **Rotation:** secrets can be changed without a code change (restart or reload).

**Things people forget**
- **Never log** configuration objects (they contain secrets).
- **Defaults:** safe defaults for development, no default for secrets in production.
- **Per-environment resources:** separate databases, buckets and keys per environment, so staging cannot touch production data.
- **Access:** who can read production secrets, and an audit trail.
- **Drift:** one place describes the configuration (infrastructure as code).

**Real-time example (PrepHub)**
§apps/api/src/config/env.ts§ parses the environment once with Zod and exits on error; the repository has §.env.example§ files and ignores §.env§; the first admin's password comes from the environment (never the repo); the plan for AWS is one image with values and secrets from SSM or Secrets Manager.

**Common mistakes**
- Committing a §.env§ or baking it into the image.
- A different build per environment for the back end.
- Putting a secret in a §NEXT_PUBLIC_§ variable (it ships to every browser).
- Reading §process.env§ all over the code instead of one validated object.
- Long-lived cloud keys in CI secrets.

**One-line answer:** one image, runtime configuration from env and a secrets manager, validated at boot, with no secrets in git or images.`,
          ["Why validate environment variables at startup?", "What is the difference between config and secrets?", "Why is a NEXT_PUBLIC variable not a secret?", "How does the same image run in staging and production?", "How would you rotate a database password without downtime?"], ["ci-cd-pipeline-for-a-full-stack-app", "docker-image-vs-container-dockerfile-compose", "secure-a-node-express-api"]),
        iq("Senior deep dives", "aws-services-full-stack-developer-should-know", "Which AWS services should a full-stack developer know?", "Compute, storage, network, data, messaging, security and observability services, and how they fit together for a typical web app.", "MEDIUM", ["AWS", "Cloud", "Architecture"],
`A full-stack developer should know the services that host and connect a typical web app: compute (EC2, ECS and Fargate, Lambda), storage and delivery (S3, CloudFront), networking (VPC, ALB, Route 53), data (RDS, DynamoDB, ElastiCache), messaging (SQS, SNS, EventBridge), security (IAM, Secrets Manager, ACM) and observability (CloudWatch), plus the container registry and CI/CD services. I can draw how they fit together and say why each is chosen.`,
`**A typical architecture**
§§§text
Browser -> Route 53 (DNS) -> CloudFront (CDN, HTTPS via ACM) -> S3 (static assets)
                                   \\-> ALB (load balancer) -> ECS Fargate tasks (Next.js / API containers, images from ECR)
                                                                  |-> RDS PostgreSQL (private subnet)
                                                                  |-> ElastiCache Redis (cache, rate limits)
                                                                  |-> SQS queue -> worker tasks / Lambda (background jobs, webhooks)
                                                                  \\-> S3 (uploads via pre-signed URLs)
Secrets Manager / SSM (config)    IAM roles (permissions)    CloudWatch (logs, metrics, alarms)
§§§

**Services by purpose**
| Area | Services | What to know |
|---|---|---|
| **Compute** | **EC2** (servers), **ECS** with **Fargate** (containers without managing servers), **Lambda** (functions per event), Elastic Beanstalk / App Runner (simpler PaaS) | EC2 vs containers vs Lambda: control, cost model, cold starts, execution limits |
| **Container registry** | **ECR** | Push images in CI, pull from ECS |
| **Storage and CDN** | **S3**, **CloudFront**, EBS, EFS | S3 for uploads and static files; **pre-signed URLs** for direct browser uploads; CloudFront caching, invalidations and HTTPS |
| **Networking** | **VPC**, subnets, security groups, **ALB**, **Route 53**, **ACM**, NAT gateway | Public vs private subnets, least-open security groups, health checks, TLS certificates |
| **Databases** | **RDS** / Aurora (PostgreSQL, MySQL), **DynamoDB**, **ElastiCache** (Redis) | Multi-AZ, backups, read replicas, connection pooling; DynamoDB key design |
| **Messaging and events** | **SQS** (queues), **SNS** (fan-out), **EventBridge** (events and schedules), Kinesis | Standard vs FIFO, visibility timeout, dead-letter queues, idempotent workers |
| **API and auth** | API Gateway, **Cognito**, AppSync | Managed APIs and user pools |
| **Security** | **IAM** (users, roles, policies), **Secrets Manager** and **SSM Parameter Store**, KMS, WAF, GuardDuty | **Least privilege**, roles for services (no keys in code), encryption at rest and in transit |
| **Observability** | **CloudWatch** (logs, metrics, alarms), X-Ray, CloudTrail | Structured logs, alarms on errors and latency, audit |
| **CI/CD and IaC** | CodeBuild, CodePipeline, CodeDeploy, **CloudFormation**, **CDK**, Terraform | Pipelines, blue/green deploys, infrastructure as code |

**Choosing compute**
| Option | Pick when |
|---|---|
| **ECS Fargate** | A containerised API or Next.js server, steady traffic, no server management (a common default) |
| **Lambda** | Spiky or event-driven work, webhooks, cron jobs, glue code; watch cold starts, time limits and connection counts to databases |
| **EC2** | Special hardware, full control, cost optimisation at scale |
| **Amplify / Vercel** | Front-end hosting with Git-based deploys and previews |

**Security basics (very commonly asked)**
- **IAM least privilege**, one role per service, **no long-lived access keys** (instance and task roles, OIDC from CI).
- Databases in **private subnets**, accessed only from the app's security group.
- **S3 buckets private** by default; share through pre-signed URLs or CloudFront.
- **Secrets** in Secrets Manager or SSM, rotated; environment variables injected at runtime.
- **HTTPS** with ACM certificates; **WAF** for public endpoints.

**Cost awareness**
Right-size, use **Fargate Spot** or reserved capacity where possible, set **budgets and alarms**, delete unused resources, avoid cross-AZ and NAT data charges, expire S3 data with lifecycle rules.

**Real-time example**
A media platform: the API and Next.js run on ECS Fargate behind an ALB, uploads go straight to S3 with pre-signed URLs, a content-delivery job is queued in **SQS** and processed by a worker task that retries safely and sends failures to a dead-letter queue, a scheduled **EventBridge** rule runs nightly clean-ups, CloudWatch alarms notify on error rates, and CodePipeline or GitHub Actions deploys new image tags.

**Common mistakes**
- Wide-open security groups or public databases.
- Long-lived access keys in code or CI.
- Using Lambda for long, connection-heavy work without pooling (or RDS Proxy).
- No alarms, no backups, no tags.
- Ignoring costs until the bill arrives.

**One-line answer:** know compute (ECS, Lambda, EC2), S3 and CloudFront, VPC and ALB, RDS and Redis, SQS and EventBridge, IAM and Secrets Manager, CloudWatch, and how they combine securely.`,
          ["ECS Fargate vs Lambda vs EC2: how do you choose?", "How do browsers upload to S3 safely?", "Why is a database in a private subnet?", "What is the difference between SQS and SNS?", "How do you avoid storing AWS keys in CI?"], ["aws-core-services", "aws-iam", "ec2-vs-lambda"]),
      ]),
    ],
  },
  {
    slug: "caching-redis",
    name: "Caching, Redis & Rate Limits",
    description: "",
    sections: [
      interviewSection("Caching strategies and the problems they create.", [
        iq("Senior deep dives", "redis-cache-aside-node-example", "How does Redis caching work? Explain cache-aside with a Node example", "The application checks Redis first, loads from the database on a miss, stores the result with a TTL, and invalidates on change.", "MEDIUM", ["Redis", "Caching", "Cache-aside"],
`In the cache-aside pattern the application asks Redis first; on a hit it returns the cached value, on a miss it reads the database, stores the result in Redis with a time-to-live, and returns it. Writes update the database and then delete or refresh the cached key. It keeps the cache simple and optional, but needs expiry, invalidation and protection against a cache stampede when a hot key expires.`,
`**The flow**
§§§text
read:   GET key -> HIT: return it
                -> MISS: read DB -> SET key value EX ttl -> return it
write:  update DB -> DEL key   (or SET the new value)
§§§
The app talks to **both** the cache and the database (the cache does not load data itself, unlike read-through).

**Node example (run against a real Redis 7 container)**
§§§ts
async function getProduct(id: string) {
  const key = "product:" + id;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);                          // cache hit
  const product = await db.product.findUnique({ where: { id } });   // miss: go to the database
  if (product) await redis.set(key, JSON.stringify(product), "EX", 30);   // store with a 30 s TTL
  return product;
}
async function updateProduct(id: string, data: Partial<Product>) {
  const updated = await db.product.update({ where: { id }, data });
  await redis.del("product:" + id);                          // invalidate so the next read refills
  return updated;
}
§§§
Test results: the first call was served from the **database** (1 DB call), the second from the **cache** (still 1 DB call), §TTL product:1§ returned **30** seconds, and after §DEL§ the next read went to the database again.

**Cache stampede (thundering herd)**
When a hot key expires, many requests miss at once and all hit the database. Test: **20 concurrent requests for one cold key caused 20 database calls**. Protect it:
§§§ts
const got = await redis.set("lock:" + key, "1", "NX", "PX", 5000);   // only one request gets "OK"
if (got === "OK") { /* load from DB, SET the key, DEL the lock */ }
else { /* wait briefly and re-check the cache */ }
§§§
With this lock, the same 20 concurrent requests made **1** database call. Other defences: **single-flight** in the app process, **TTL jitter** (random extra seconds so keys do not expire together), **stale-while-revalidate** (serve the old value while one request refreshes), and early refresh of hot keys.

**Commands worth knowing (verified)**
- §SET key value EX 30§ (with expiry), §SET key v NX PX 5000§ (set only if missing: the second attempt returned §nil§), §GET§, §DEL§, §EXPIRE§, §TTL§, §INCR§ (atomic counter: returned 1 then 2), §MGET§.
- Data types: strings, hashes (objects), lists (queues), sets, sorted sets (leaderboards), streams, pub/sub.
- **Eviction:** when memory is full the policy decides (§allkeys-lru§ is typical for caches). The default in the Redis 7 image I tested was **§noeviction§** (writes fail when full), so a cache must set a policy and §maxmemory§.

**Other caching patterns**
| Pattern | How it works |
|---|---|
| **Read-through** | The cache loads from the database itself on a miss |
| **Write-through** | Writes go to the cache, which writes to the database (consistent, slower writes) |
| **Write-behind** | Write to the cache, flush to the database later (fast, risk of loss) |
| **Refresh-ahead** | Refresh hot keys before they expire |

**What to cache (and not)**
Cache expensive or frequently read, rarely changing data (catalogues, configuration, computed reports, sessions). Do not cache highly personalised data under a shared key, or data that must always be exact (balances, stock at checkout).

**Design details**
- **Key design:** §entity:id:version§, include anything the value depends on (locale, user id when personal).
- **TTL as a safety net** even when you invalidate explicitly; cache **negative results** briefly to stop repeated misses.
- **Consistency:** between the DB update and the DEL there is a short window of stale data; accept it or use versioned keys. Never cache errors.
- **Serialisation size** and compression; **monitoring** hit ratio, memory and latency.
- Redis is a **single point of failure** unless you use replication or a managed service (ElastiCache) with Multi-AZ; the app must keep working if the cache is down (fall back to the database).

**Real-time example**
A product page reads from Redis with a 5-minute TTL and invalidates the key when an admin edits the product. A flash-sale page adds a lock and TTL jitter so that expiring keys do not flood the database. (PrepHub's Next.js layer caches with §"use cache"§ in the web server's memory; Redis is the planned shared cache and rate-limit store.)

**Common mistakes**
- No TTL (stale forever, memory growth).
- Caching before measuring a real bottleneck.
- Forgetting invalidation on every write path.
- No stampede protection on hot keys.
- Treating the cache as the source of truth.

**One-line answer:** check Redis, fall back to the database on a miss, store with a TTL, delete on write, and protect hot keys from stampedes.`,
          ["What is a cache stampede and how do you prevent it?", "Cache-aside vs read-through vs write-through?", "How do you keep the cache consistent with the database?", "What eviction policy would you use for a cache?", "What happens if Redis is down?"], ["cache-aside", "cache-stampede", "cache-invalidation"]),
      ]),
    ],
  },
];
