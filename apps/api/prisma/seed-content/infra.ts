import { q, questions, type CategoryDef } from "./types.js";

/** Caching, Redis, rate limits, AWS, queues, cron jobs, Docker and environment configs. */
export const infra: CategoryDef[] = [
  {
    slug: "caching-redis",
    name: "Caching, Redis & Rate Limits",
    description: "Making reads fast, keeping data fresh, and protecting an API from overload.",
    sections: [
      questions("Caching strategies and the problems they create.", [
        q("cache-aside", "What is the cache-aside pattern?", "The app checks the cache first and fills it on a miss.", "MEDIUM", ["Caching"],
`Read: look in the cache; on a **hit** return it; on a **miss** read the database, **store it with a TTL**, return it. Write: update the database, then **delete** (or update) the cached key. It is the most common strategy because the cache stays optional: if it is down, you just read the database.`),
        q("cache-invalidation", "How do you invalidate a cache?", "TTL, explicit delete on write, or versioned keys.", "HARD", ["Caching"],
`"There are only two hard things: cache invalidation and naming things." Options: a **TTL** (simple, eventually fresh), **delete on write** (precise, but you must know every key affected), or **versioned keys** (§content:v12:...§ and bump the version on any change: one increment invalidates everything).`),
        q("cache-stampede", "What is a cache stampede and how do you prevent it?", "Many requests rebuild the same expired key at once.", "HARD", ["Caching", "Performance"],
`When a hot key expires, hundreds of requests miss together and all hit the database. Prevent with **single-flight** (one request rebuilds, the rest wait for it), a short **lock** on the key, **jittered TTLs** so keys do not expire together, or serving **stale while revalidating**.`),
        q("http-caching", "How does HTTP caching work?", "Cache-Control says how long; ETag lets clients revalidate cheaply.", "MEDIUM", ["Caching", "HTTP"],
`§Cache-Control: max-age=60§ lets browsers/CDNs reuse the response for 60 s. An **ETag** is a fingerprint: the client sends §If-None-Match§ and the server answers **304 Not Modified** with no body when unchanged. §Vary§ tells caches which request headers change the response. Never cache private data with §public§.`),
        q("what-to-cache", "What should you cache, and what not?", "Read-heavy, slow-to-compute, rarely changing data.", "EASY", ["Caching"],
`Good: public content, configuration, results of expensive queries, session lookups. Bad: data that must be exact (balances), data that changes on every request, or per-user data in a shared cache without the user in the key.`),
      ], "caching", "Caching"),
      questions("Redis fundamentals.", [
        q("what-is-redis", "What is Redis and what is it used for?", "An in-memory key-value store with rich data types.", "EASY", ["Redis"],
`Redis keeps data in **memory**, so reads take microseconds. Typical uses: **cache**, session store, **rate limiting**, queues (lists, streams, BullMQ), leaderboards (sorted sets), pub/sub and distributed locks.`),
        q("redis-data-types", "Which Redis data types do you know?", "Strings, hashes, lists, sets, sorted sets, streams.", "MEDIUM", ["Redis"],
`**String** (cache values, counters with INCR), **hash** (an object's fields), **list** (queue), **set** (unique members), **sorted set** (ranked, leaderboards, delayed jobs by score), **stream** (log of events with consumer groups), plus bitmaps and HyperLogLog.`),
        q("redis-eviction-and-ttl", "What happens when Redis runs out of memory?", "The eviction policy decides.", "MEDIUM", ["Redis", "Caching"],
`With §maxmemory§ set, the **eviction policy** applies: §noeviction§ (writes fail), §allkeys-lru§ (drop least recently used, the usual cache choice), §volatile-ttl§ and others. Give cache keys a **TTL** so memory is reclaimed even without eviction.`),
        q("redis-persistence", "RDB vs AOF persistence", "Snapshots versus an append-only log.", "HARD", ["Redis"],
`**RDB** writes point-in-time snapshots: compact and fast to restore, but you can lose minutes of writes. **AOF** logs every write: more durable (fsync every second or always), larger and slower to replay. Many setups enable both. For a pure cache you may use neither.`),
        q("redis-single-threaded", "Why is Redis fast if it is single-threaded?", "Memory, no locks, and I/O multiplexing.", "HARD", ["Redis"],
`Commands execute on **one thread**, so there are no locks or context switches; data lives in memory; and an event loop multiplexes thousands of connections. A slow command (§KEYS *§, huge sorted-set operations) blocks everyone, so use §SCAN§ and keep commands cheap.`),
      ], "redis", "Redis"),
      questions("Protecting an API from too many requests.", [
        q("rate-limiting-algorithms", "Rate-limiting algorithms: fixed window, sliding window, token bucket", "Different ways of counting, with different trade-offs.", "HARD", ["Rate Limiting"],
`**Fixed window**: count per minute; simple, but allows a double burst at the window edge. **Sliding window**: counts the last N seconds exactly (more memory) or approximately (two weighted windows). **Token bucket**: tokens refill steadily and each request spends one: allows short bursts at an average rate. **Leaky bucket** smooths traffic to a constant rate.`),
        q("rate-limit-redis", "How do you implement rate limiting across several servers?", "Share the counter in Redis, atomically.", "HARD", ["Rate Limiting", "Redis"],
`In-memory counters are per process, so use **Redis** as the shared store. Use an atomic §INCR§ with §EXPIRE§ (or a Lua script / sorted set for sliding windows) so concurrent requests cannot race. Key by user id when logged in, else by IP.`),
        q("rate-limit-response", "What should a rate-limited response look like?", "429 with a Retry-After header.", "EASY", ["Rate Limiting", "REST"],
`Return **429 Too Many Requests** with §Retry-After§ (seconds) and, optionally, §X-RateLimit-Limit§, §-Remaining§ and §-Reset§. Apply **stricter limits to login, password reset and search** than to general reads, and decide whether to fail open or closed if the store is down.`),
        q("rate-limit-vs-lockout", "Rate limiting vs account lockout", "One slows traffic, the other protects an account.", "MEDIUM", ["Rate Limiting", "Security"],
`Rate limiting caps requests per client/IP; lockout stops guessing against **one account** after N failures. Lockout alone lets an attacker lock real users out, so combine both, with short, growing delays rather than permanent locks.`),
      ], "rate-limiting", "Rate Limiting"),
    ],
  },
  {
    slug: "aws-queues-cron",
    name: "AWS, Queues & Cron Jobs",
    description: "Core AWS services, background workers with SQS, and scheduled jobs.",
    sections: [
      questions("AWS services you are expected to know.", [
        q("aws-core-services", "Which AWS services would you use to host a Node API?", "Compute, storage, database, networking, and secrets.", "MEDIUM", ["AWS"],
`**Compute**: EC2 (servers), ECS/Fargate (containers) or Lambda (functions). **Database**: RDS (Postgres). **Cache**: ElastiCache (Redis). **Files**: S3. **Network**: VPC, load balancer (ALB), Route 53, CloudFront (CDN). **Secrets**: Secrets Manager or SSM Parameter Store. **Logs/metrics**: CloudWatch.`),
        q("aws-iam", "What is IAM, and what is least privilege?", "Who can do what to which AWS resource.", "MEDIUM", ["AWS", "Security"],
`IAM defines **users, roles and policies**. Give each app a **role** with only the permissions it needs (§s3:GetObject§ on one bucket, not §*§). Prefer roles over long-lived access keys: services get temporary credentials automatically.`),
        q("s3-basics", "What is S3 and how do you let a user upload a file safely?", "Object storage; use pre-signed URLs.", "MEDIUM", ["AWS"],
`S3 stores objects in buckets: durable, cheap, with lifecycle rules. Keep buckets **private**. To let browsers upload, the API issues a **pre-signed URL** that is valid for minutes for one key, so the file goes straight to S3 without passing through your server.`),
        q("ec2-vs-lambda", "EC2 vs Lambda vs containers", "Servers you manage, functions per request, or packaged apps.", "MEDIUM", ["AWS"],
`**EC2**: full control, you patch and scale it. **Lambda**: pay per invocation, scales to zero, but cold starts and time limits. **ECS/Fargate**: run your Docker image without managing servers. A steady API often fits containers; spiky or event-driven work fits Lambda.`),
      ], "aws", "AWS"),
      questions("Background work with queues.", [
        q("why-use-a-queue", "Why use a queue for background work?", "Respond fast, absorb spikes, retry safely.", "MEDIUM", ["Queues", "SQS"],
`Slow or unreliable work (sending email, resizing images, calling partners) should not happen inside the request. The API enqueues a message and returns immediately; a **worker** processes it. Benefits: faster responses, **load levelling** during spikes, **retries**, and independent scaling of workers.`),
        q("sqs-standard-vs-fifo", "SQS standard vs FIFO queues", "At-least-once with best-effort order, or strict order with limits.", "HARD", ["Queues", "SQS"],
`**Standard**: nearly unlimited throughput, **at-least-once** delivery (duplicates possible) and no ordering guarantee. **FIFO**: strict order per message group and exactly-once processing within a window, at lower throughput. Either way, make consumers **idempotent**.`),
        q("sqs-visibility-timeout", "What are the visibility timeout and a dead-letter queue?", "How SQS hides in-flight messages and parks failures.", "HARD", ["Queues", "SQS"],
`When a worker receives a message it becomes **invisible** for the visibility timeout. If the worker deletes it in time, it is done; if it crashes, the message reappears for another attempt. After **maxReceiveCount** failures SQS moves it to a **dead-letter queue** so one poison message does not loop forever and you can inspect it.`),
        q("idempotent-workers", "How do you make a worker safe to retry?", "Doing a job twice must be harmless.", "HARD", ["Queues"],
`Because delivery is at-least-once, store an **idempotency key** (message or job id) and skip work already done, use upserts instead of inserts, and make external calls safe to repeat. Delete the message only **after** the work succeeded.`),
      ], "sqs-and-workers", "SQS & Workers"),
      questions("Scheduled jobs.", [
        q("cron-in-node", "How do you run scheduled jobs in a Node system?", "Cron expressions, run by one scheduler.", "MEDIUM", ["Cron"],
`A cron expression (§0 3 * * *§ = 03:00 daily) defines the schedule. In Node use §node-cron§ or BullMQ repeatable jobs; on AWS use **EventBridge Scheduler** to trigger a Lambda or enqueue to SQS. Keep the scheduled job tiny: it should **enqueue** work, not do it.`),
        q("cron-multiple-instances", "What goes wrong when you run cron on several instances?", "Every instance fires it, so jobs run N times.", "HARD", ["Cron", "Queues"],
`If the schedule lives inside the app and you run three copies, each runs the job. Solve by having **one scheduler** (a separate process or EventBridge), a **distributed lock** (Redis §SET NX PX§, a Postgres advisory lock) or a queue with unique job ids.`),
        q("typical-cron-jobs", "Examples of scheduled jobs in a content app", "Cleanup, digests and reports.", "EASY", ["Cron"],
`Purge expired sessions and reset tokens, enforce **audit-log retention**, send a daily digest email, refresh cached or search data, publish entries scheduled for a date, and take backups.`),
      ], "cron-jobs", "Cron Jobs"),
    ],
  },
  {
    slug: "docker-configs",
    name: "Docker & Environment Configs",
    description: "Packaging apps in containers and configuring them per environment without leaking secrets.",
    sections: [
      questions("Docker questions with practical answers.", [
        q("image-vs-container", "Image vs container", "A read-only template versus a running instance.", "EASY", ["Docker"],
`An **image** is a layered, immutable package (OS files, runtime, your code). A **container** is a running (or stopped) instance of an image with its own writable layer, processes and network. One image can run many containers.`),
        q("dockerfile-best-practices", "How do you write a good Dockerfile for a Node app?", "Small, cached, non-root, reproducible.", "MEDIUM", ["Docker"],
`- Small base image (§node:22-alpine§ or slim), pinned version.
- Copy §package.json§ and lockfile first, install, then copy source: dependency layer is **cached**.
- **Multi-stage build**: compile in one stage, copy only §dist§ and production dependencies into the final one.
- Run as a **non-root** user, add a §.dockerignore§, set §NODE_ENV=production§.`),
        q("docker-volumes-networks", "Volumes and networks in Docker", "Persist data and let containers talk by name.", "MEDIUM", ["Docker"],
`A container's filesystem disappears with it, so databases need a **volume** (or bind mount). Containers on the same user-defined **network** (e.g. from Compose) reach each other by **service name** (§postgres:5432§), not §localhost§.`),
        q("docker-compose", "What is Docker Compose for?", "Describe a multi-container app in one file.", "EASY", ["Docker"],
`§docker-compose.yml§ declares services (API, web, Postgres, Redis), their ports, environment, volumes and dependencies, and §docker compose up§ starts everything together: ideal for local development and simple deployments.`),
        q("container-vs-vm", "Containers vs virtual machines", "Share the host kernel versus a full guest OS.", "EASY", ["Docker"],
`A VM includes a whole guest operating system on a hypervisor: heavy, slow to start, strongly isolated. Containers share the host **kernel** and isolate processes with namespaces and cgroups: light, start in seconds, but weaker isolation.`),
      ], "docker", "Docker"),
      questions("Configuration per environment.", [
        q("twelve-factor-config", "How should an app handle configuration?", "Environment variables, not code.", "MEDIUM", ["Config"],
`Following the **twelve-factor** idea: the same build runs everywhere, and **environment variables** supply what differs (database URL, API keys, ports). Never hard-code or commit secrets; commit a §.env.example§ with placeholders, and keep real values in the environment or a secrets manager.`),
        q("validate-env", "Why validate environment variables at startup?", "Fail fast with a clear message.", "EASY", ["Config"],
`Parse §process.env§ once with a schema (Zod): required values, types (numbers, URLs), defaults. A missing variable then stops the app **at boot** with a readable error, instead of causing a puzzling crash in the middle of a request.`),
        q("secrets-management", "Where should production secrets live?", "A secrets manager, injected at runtime.", "MEDIUM", ["Config", "Security", "AWS"],
`Use **AWS Secrets Manager** or SSM Parameter Store (or Vault), give the app's IAM role read access, and inject values at start-up. Rotate them regularly, never log them, and never bake them into images.`),
        q("env-per-environment", "How do dev, staging and production differ?", "Same code, different config and safeguards.", "EASY", ["Config"],
`Each environment has its own database, keys and URLs. Development logs email instead of sending, relaxes CORS to localhost, and uses seed data; production uses real providers, secure cookies, strict CORS and no debug output. Keep them as similar as possible so staging predicts production.`),
      ], "env-configs", "Environment Configs"),
    ],
  },
];
