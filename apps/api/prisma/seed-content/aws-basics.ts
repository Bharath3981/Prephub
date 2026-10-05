import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started with AWS";
const G2 = "2. Identity and secrets";
const G3 = "3. Compute";
const G4 = "4. Storage and databases";
const G5 = "5. Networking";
const G6 = "6. Queues and messaging";
const G7 = "7. Workers and scheduled jobs";
const G8 = "8. Operating on AWS";
const G9 = "9. AWS in PrepHub";

/** AWS, queues and cron jobs from zero, in learning order. */
export const awsBasics: CategoryDef[] = [
  {
    slug: "aws-queues-cron",
    name: "AWS, Queues & Cron Jobs",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn AWS, message queues (SQS) and scheduled jobs from the basics, in order, then see how PrepHub will use them.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "aws-what-is-cloud", "What is the cloud, and what is AWS?", "Renting computing power and services instead of owning servers.", ["AWS", "Basics"],
`**Cloud computing** means using computers, storage and services owned by a provider and paid for **as you use them**, instead of buying and running your own servers. **AWS (Amazon Web Services)** is the largest provider; Azure and Google Cloud are the other big ones.

Why teams use it:
- **No upfront hardware**: start in minutes, pay for what you use.
- **Scale up and down** with demand.
- **Global reach**: run close to users in many countries.
- **Managed services**: AWS runs the databases, queues and load balancers for you (patching, backups, failover).

Service models: **IaaS** (raw virtual machines: EC2), **PaaS** (you bring code, they run it: Elastic Beanstalk, App Runner, Lambda) and **SaaS** (finished software).

AWS has 200+ services, but a typical web app uses a handful: **compute** (EC2/ECS/Lambda), **storage** (S3), **database** (RDS), **network** (VPC, load balancer), **identity** (IAM) and **monitoring** (CloudWatch). This course covers those, plus **queues (SQS)** and **scheduled jobs**.`, 4, ["aws-core-services"]),
          lesson(G1, "aws-regions-and-azs", "Regions and Availability Zones", "Where your resources physically live.", ["AWS", "Basics"],
`- A **Region** is a geographic area with several data centres (§us-east-1§ N. Virginia, §eu-west-1§ Ireland, §ap-south-1§ Mumbai). Resources are created **in one region** and are isolated from other regions.
- An **Availability Zone (AZ)** is one or more separate data centres inside a region (§us-east-1a§, §1b§…), with independent power and networking, connected by fast links.
- **Edge locations** serve cached content (CloudFront).

Choosing a region: **latency** to your users, **data-residency/legal** rules, **price**, and **service availability** (new services appear in some regions first).

High availability = spread across **at least two AZs**: if one fails, the other keeps serving (a load balancer in front, a database with **Multi-AZ**). Spreading across **regions** is for disaster recovery and global apps, and is more complex.

Many things are **regional** (EC2, RDS, SQS), while **IAM** and **Route 53** are global. Always check which region the console and your SDK are using: "my resource disappeared" usually means "wrong region".`, 4),
          lesson(G1, "aws-account-and-billing", "Your account, billing and avoiding surprise bills", "Set up safely before you build.", ["AWS", "Basics", "Cost"],
`Start safely:
1. Create the account, then **lock the root user**: enable **MFA**, do not create access keys for it, and use it only for rare billing tasks.
2. Create an **admin identity** for daily work (IAM Identity Center or an IAM user with MFA) and never use root again.
3. Set up **budgets and alerts** (AWS Budgets): an email when spending passes, say, 5 or 10 dollars.
4. Understand the **free tier** (some services are free for 12 months, some always free up to limits).

What costs money: running **compute** (per second/hour), **storage** (per GB-month), **data transfer out** to the internet, **requests**, and things left running (a forgotten database, an idle NAT gateway, unattached IP addresses).

Habits: **tag** resources (§project§, §env§), delete experiments, use **Cost Explorer** to see what you pay for, and prefer separate **accounts** for production and experiments (AWS Organizations).`, 4, ["aws-cost-management"]),
          lesson(G1, "aws-console-cli-sdk", "Console, CLI and SDK", "Three ways to talk to AWS.", ["AWS", "Tooling"],
`Everything in AWS is an **API call**; there are three common front ends:

- **Management Console**: the website. Good for learning and looking around.
- **AWS CLI**: commands from a terminal, good for scripts.

§§§bash
aws configure                                   # or: aws sso login   (preferred: temporary credentials)
aws s3 ls
aws sqs send-message --queue-url "$URL" --message-body '{"hello":"world"}'
aws sts get-caller-identity                     # "who am I?" — the first command to run when debugging access
§§§

- **SDKs** for your language. In Node.js use **AWS SDK v3** (modular clients):

§§§js
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
const sqs = new SQSClient({ region: "eu-west-1" });      // credentials are found automatically
await sqs.send(new SendMessageCommand({ QueueUrl: url, MessageBody: JSON.stringify({ hello: "world" }) }));
§§§

The SDK finds credentials in a **chain**: environment variables, the shared credentials file, SSO, then the **role attached to the compute** (ECS task role, Lambda role, EC2 instance profile). In production you should rely on the **attached role**, not stored keys.`, 4),
          lesson(G1, "aws-shared-responsibility", "The shared responsibility model", "What AWS secures, and what you must.", ["AWS", "Security"],
`Security on AWS is split:

- **AWS is responsible for security *of* the cloud**: physical data centres, hardware, the virtualisation layer, and the managed service software.
- **You are responsible for security *in* the cloud**: your **data**, who has **access** (IAM), **network rules** (security groups), operating-system patches on **EC2 you run**, application code, encryption choices, and correct configuration.

The more **managed** the service, the less you handle: with **Lambda** you only secure your code and permissions; with **EC2** you also patch the OS; with **S3** you choose bucket policies and encryption.

Most real incidents are **customer misconfiguration**: a public S3 bucket, an over-powerful role, an open database port, a leaked access key. The fixes are mostly in the next stage: **least-privilege IAM**, private networking, encryption, and no secrets in code.`, 3),

          // ------------------------------------------------------------------ 2. Identity and secrets
          lesson(G2, "aws-iam-fundamentals", "IAM: users, groups, roles and policies", "Who can do what to which AWS resource.", ["AWS", "IAM", "Security"],
`**IAM (Identity and Access Management)** controls access to everything.

- **User**: a person or program with long-term credentials (avoid for people; use **SSO / Identity Center**).
- **Group**: users sharing permissions.
- **Role**: an identity with **no password**, **assumed temporarily** by a user, a service or another account. Credentials are short-lived and rotate automatically. **Prefer roles.**
- **Policy**: a JSON document listing what is **allowed or denied**.

§§§json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["sqs:SendMessage", "sqs:ReceiveMessage", "sqs:DeleteMessage"],
    "Resource": "arn:aws:sqs:eu-west-1:123456789012:prephub-jobs"
  }]
}
§§§

Each statement has an **Effect**, **Actions**, **Resources** (identified by **ARN**) and optional **Conditions**. Access is **denied by default**; an explicit **Deny** always wins.

Golden rule: **least privilege**: grant exactly the actions on exactly the resources a job needs, nothing more. Use §aws sts get-caller-identity§ and the **IAM policy simulator** when debugging "AccessDenied".`, 5, ["aws-iam"]),
          lesson(G2, "aws-roles-for-services", "Giving your app permissions with roles", "No access keys in code: the compute assumes a role.", ["AWS", "IAM", "Security"],
`Your application needs AWS permissions (read a queue, write to S3). **Never** put access keys in code, environment files or images: they leak. Instead attach a **role** to the compute and the SDK uses its temporary credentials automatically.

- **EC2**: an **instance profile** (a role for the instance).
- **ECS/Fargate**: a **task role** (for your app's code) and a separate **execution role** (so ECS can pull the image and write logs).
- **Lambda**: the function's **execution role**.
- **Developers locally**: **SSO** temporary credentials (§aws sso login§).
- **CI/CD**: **OIDC** federation lets GitHub Actions assume a role with no stored keys.

Each role has a **permissions policy** (what it can do) and a **trust policy** (who may assume it). Create **one role per application and environment** with only that app's permissions, so a compromised service cannot touch anything else.

If you must use access keys (rare), **rotate** them, store them in a secrets manager, and delete unused ones.`, 4),
          lesson(G2, "aws-secrets-and-config", "Secrets Manager and Parameter Store", "Keep configuration and secrets out of your code.", ["AWS", "Config", "Security"],
`Where do database passwords and API keys live in production?

- **AWS Secrets Manager**: stores secrets **encrypted**, controls access with IAM, logs every read, and can **rotate** them automatically (for RDS databases, for example). Costs a little per secret.
- **SSM Parameter Store**: hierarchical config values (§/prephub/prod/DATABASE_URL§); **SecureString** parameters are encrypted with KMS; the standard tier is free.

How an app uses them:
1. The role has permission to **read only its own** secrets.
2. At start-up the app (or the platform, for example ECS can inject secrets as environment variables) **fetches** them.
3. The values stay in memory; **never log them**.

Rules: separate secrets **per environment**, rotate them regularly, give humans read access only when required, and keep **non-secret** configuration (a queue URL, a feature flag) in plain parameters or environment variables.`, 4, ["secrets-management"]),
          lesson(G2, "aws-kms-and-encryption", "Encryption and KMS", "At rest, in transit, and who holds the keys.", ["AWS", "Security"],
`Two kinds of encryption to remember:

- **In transit**: data moving over the network, protected by **TLS (HTTPS)**. Use certificates from **ACM** on load balancers and CloudFront; enforce HTTPS only.
- **At rest**: data stored on disks, protected by **encryption keys**. S3, RDS, EBS, SQS and DynamoDB can all encrypt at rest, often by simply ticking an option or using the default.

**AWS KMS (Key Management Service)** creates and manages the keys. An **AWS-managed key** is automatic and free of management; a **customer-managed key (CMK)** lets you control the **key policy**, **rotation** and auditing (CloudTrail logs every use of a key). Services use **envelope encryption**: KMS protects a small data key, and the data key encrypts the big data.

Practical advice: turn on **default encryption** everywhere (it is cheap), use customer-managed keys when you need separation of duties or audit evidence, and remember that **encryption does not replace access control**: anyone with permission to use the key and read the data can still read it.`, 4),

          // ------------------------------------------------------------------ 3. Compute
          lesson(G3, "aws-ec2-fundamentals", "EC2: virtual servers", "The classic way to run code on AWS.", ["AWS", "EC2", "Compute"],
`**EC2 (Elastic Compute Cloud)** gives you a virtual machine.

Key concepts:
- **Instance type**: CPU, memory and network size (§t3.micro§ small and burstable, §m6i.large§ general purpose, §c6i§ compute-heavy, §r6i§ memory-heavy).
- **AMI**: the image the instance starts from (Amazon Linux, Ubuntu).
- **Key pair / SSM Session Manager**: how you log in (prefer **Session Manager**: no open SSH port).
- **EBS volume**: the disk, which survives restarts; **instance store** is temporary.
- **Security group**: the instance's firewall.
- **User data**: a script that runs at first boot.
- **Pricing**: **on-demand** (flexible), **reserved / savings plans** (commit for a discount), **spot** (up to ~90% cheaper but can be interrupted: for fault-tolerant work).

You are responsible for **OS patching, scaling and monitoring**. Use EC2 when you need full control (special software, long-running servers). For most web apps, **containers or Lambda** remove that work.

Run several instances across AZs behind a **load balancer** in an **Auto Scaling group** for availability.`, 5, ["ec2-vs-lambda"]),
          lesson(G3, "aws-containers-ecs-fargate", "Containers on AWS: ECS and Fargate", "Run your Docker image without managing servers.", ["AWS", "ECS", "Docker", "Compute"],
`If your app is in a **Docker image**, AWS can run it for you:

- **ECR**: the registry where you push images.
- **ECS (Elastic Container Service)**: AWS's container orchestrator. You define a **task definition** (image, CPU/memory, environment, ports, roles, logging) and a **service** (how many copies to keep running, behind which load balancer).
- **Fargate**: the "serverless" way to run ECS tasks: **no servers to manage**, you pay for the CPU and memory your tasks use. (The alternative is ECS on your own EC2 instances.)
- **EKS** is managed Kubernetes, powerful but heavier.

§§§text
Push image → ECR → ECS service (3 tasks, spread across 2 AZs) → ALB → users
§§§

Benefits: reproducible deployments, rolling updates, automatic replacement of failed tasks, scaling by CPU or request count. A natural place for both the **API** and **queue worker** processes (same image, different command). Remember to log to **stdout** (collected by CloudWatch) and to handle **SIGTERM** for graceful shutdown.`, 5, ["dockerfile-best-practices"]),
          lesson(G3, "aws-lambda-fundamentals", "Lambda: functions without servers", "Run code on events, pay per execution.", ["AWS", "Lambda", "Compute"],
`**Lambda** runs a **function** in response to an event, scales automatically (even to zero) and bills by invocation and duration.

§§§js
export const handler = async (event) => {
  // event: an HTTP request, an SQS batch, an S3 upload, a schedule tick...
  console.log("received", JSON.stringify(event));
  return { statusCode: 200, body: "ok" };
};
§§§

Triggers: **API Gateway/Function URL** (HTTP), **SQS**, **S3**, **EventBridge** schedules, **SNS**, DynamoDB streams.

Good to know:
- **Time limit**: up to **15 minutes** per run. Memory 128 MB-10 GB (CPU scales with memory).
- **Cold start**: the first request after idle is slower while the runtime starts; keep packages small.
- **Stateless**: do not rely on memory or local disk between calls (only /tmp, briefly).
- **Concurrency**: many copies run in parallel; protect your database with limits or a connection proxy (RDS Proxy).
- **Permissions** via the execution role.

Ideal for: event processing, scheduled tasks, glue code, spiky workloads. Less ideal for: long-running jobs, steady heavy traffic (containers can be cheaper), and apps needing persistent connections.`, 5),
          lesson(G3, "aws-choosing-compute", "Choosing: EC2, containers or Lambda", "A decision guide.", ["AWS", "Compute", "Architecture"],
`Ask four questions:

1. **How long does one unit of work run?** Under 15 minutes and event-driven → **Lambda**. Long-running servers → containers or EC2.
2. **How steady is the traffic?** Spiky or rare → Lambda (pay nothing when idle). Steady and high → containers/EC2 are often cheaper.
3. **How much control do you need?** Special OS packages, GPUs, custom networking → **EC2**. Standard app in a Docker image → **ECS Fargate**.
4. **How much do you want to operate?** The less, the more you lean to **Lambda / Fargate / App Runner**.

Typical choices:
- **A web API**: ECS Fargate behind an ALB (or App Runner for simplicity).
- **A queue worker**: ECS Fargate service scaled by queue depth, **or** a Lambda triggered by SQS.
- **A nightly job**: EventBridge Scheduler → Lambda or a scheduled Fargate task.
- **Static website**: S3 + CloudFront.
- **Special software / legacy**: EC2.

You can mix them; start with the simplest that fits.`, 4),
          lesson(G3, "aws-load-balancing-autoscaling", "Load balancers and auto scaling", "Spread traffic and match capacity to demand.", ["AWS", "Compute", "Scaling"],
`**Elastic Load Balancing**: the **Application Load Balancer (ALB)** receives HTTP(S) traffic and spreads it across healthy targets (instances or containers) in several AZs. It checks a **health endpoint** (§/health§) and stops sending traffic to failing targets; it also terminates **TLS**, and routes by path or host (§/api/*§ to the API, everything else to the website). The **Network Load Balancer** handles raw TCP/UDP at huge scale.

**Auto Scaling** changes the number of instances or tasks automatically:
- **Target tracking**: "keep average CPU at 50%" or "100 requests per target".
- **Scheduled**: scale up before a known peak.
- **Queue-based**: scale **workers** by messages waiting in SQS.

Design for it: keep servers **stateless** (sessions in Redis or tokens, files in S3), use **graceful shutdown** so scaling in does not drop requests, set sensible **min** (for availability) and **max** (to cap cost).`, 4),

          // ------------------------------------------------------------------ 4. Storage and databases
          lesson(G4, "aws-s3-fundamentals", "S3: object storage", "Buckets, objects, keys and storage classes.", ["AWS", "S3", "Storage"],
`**S3 (Simple Storage Service)** stores **objects** (files plus metadata) in **buckets**. It is durable (designed for 11 nines), scales without limit, and is the default place for uploads, backups, logs and static websites.

- A **bucket** has a globally unique name and lives in a region.
- An **object** has a **key** (§uploads/2026/avatar.png§: a flat name; "folders" are just prefixes), the data (up to 5 TB) and metadata.
- **Storage classes** trade price for access speed: **Standard**, **Standard-IA** (infrequent access), **Glacier** (archive), and **Intelligent-Tiering** (automatic).
- **Lifecycle rules** move old objects to cheaper classes or delete them (for example expire logs after 90 days).
- **Versioning** keeps older copies, protecting from accidental overwrite or delete.
- Reads and writes are **strongly consistent**.

§§§js
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
await s3.send(new PutObjectCommand({ Bucket: "my-app-uploads", Key: "uploads/a.png", Body: buffer, ContentType: "image/png" }));
§§§`, 5, ["s3-basics"]),
          lesson(G4, "aws-s3-presigned-and-security", "S3 security and pre-signed URLs", "Private by default, share with expiring links.", ["AWS", "S3", "Security"],
`**Keep buckets private.** Enable **Block Public Access** (on by default for new buckets) and grant access with **IAM roles** and **bucket policies**. Turn on **default encryption**.

How do browsers upload or download without making the bucket public? **Pre-signed URLs**: your server signs a **temporary URL** for one object and one action, valid for minutes.

§§§js
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket, Key: "uploads/" + userId + "/" + id, ContentType: "image/png" }), { expiresIn: 300 });
// the browser then PUTs the file straight to S3: it never passes through your API
§§§

Upload flow: the client asks your API for a URL → API checks permissions and **chooses the key** → client uploads directly to S3 → client tells the API it is done (or an **S3 event** triggers processing).

Validate on the server: **allowed content types and size limits** (use a presigned **POST** with conditions), generate your own keys (never trust a client file name), and scan or process uploads asynchronously. For public delivery use **CloudFront** in front of a private bucket.`, 5),
          lesson(G4, "aws-rds-postgres", "RDS: managed relational databases", "PostgreSQL without running the server.", ["AWS", "RDS", "Database"],
`**RDS (Relational Database Service)** runs PostgreSQL, MySQL, MariaDB, Oracle or SQL Server for you: provisioning, **automated backups**, patching, monitoring, and **failover**. (**Aurora** is AWS's own faster, more scalable compatible engine.)

What you configure:
- **Instance class** and **storage** (with autoscaling).
- **Multi-AZ**: a standby copy in another AZ, with automatic failover (availability).
- **Read replicas**: extra copies to serve reads (scale reads; replication is asynchronous).
- **Backups**: daily snapshots plus point-in-time recovery; test restores!
- **Network**: place it in **private subnets**, allow connections only from your app's **security group**, never from the internet.
- **Credentials** in Secrets Manager (with rotation); **encryption** at rest; TLS connections.
- **Parameter groups** for settings, and **RDS Proxy** to pool connections (important with Lambda).

You still design the schema, indexes and queries. Run **migrations** from your deploy pipeline, and watch **connections, CPU, storage and replica lag** in CloudWatch.`, 5),
          lesson(G4, "aws-dynamodb-basics", "DynamoDB: a key-value and document database", "Single-digit-millisecond access at any scale.", ["AWS", "DynamoDB", "Database"],
`**DynamoDB** is a fully managed **NoSQL** database. You design tables around **how you will query them**.

- Every item has a **partition key** (and optionally a **sort key**); together they identify it. Data is spread across partitions by the partition key, so choose one with **many distinct values** (avoid **hot partitions**).
- You read by key (**GetItem**, **Query**) very fast. **Scan** reads everything: slow and costly, avoid it.
- **Secondary indexes** (GSI/LSI) provide other access patterns.
- **Capacity modes**: **on-demand** (pay per request, automatic) or **provisioned**.
- **TTL** can auto-delete expired items (sessions, temporary data). **Streams** emit changes to Lambda.
- Strongly consistent reads are available (at higher cost); default reads are **eventually consistent**.

§§§text
Table: Jobs   PK = tenantId   SK = createdAt#jobId
Query: all jobs for a tenant, newest first
§§§

Choose DynamoDB for huge scale, simple access patterns and serverless apps. Choose **PostgreSQL (RDS)** when you need joins, ad-hoc queries and transactions across tables: most business apps.`, 5),
          lesson(G4, "aws-elasticache", "ElastiCache: managed Redis", "A cache and fast data store without running servers.", ["AWS", "Redis", "Caching"],
`**ElastiCache** runs **Redis** (or Valkey/Memcached) as a managed service: provisioning, patching, backups, **replication across AZs** and automatic failover. (**MemoryDB** is a durable, Redis-compatible database.)

Typical uses: **cache in front of RDS**, **session store**, **rate-limit counters**, **queues** (BullMQ), pub/sub.

Set-up notes:
- Put it in **private subnets**; allow only your app's **security group** on port 6379. Never expose it publicly.
- Enable **encryption in transit (TLS)** and **at rest**, and an **AUTH token/ACL**.
- Pick a **node type** by memory; enable **Multi-AZ with a replica** for availability, and **Cluster mode** to shard bigger data.
- Choose the **eviction policy** (allkeys-lru for a cache) and monitor **hit ratio, evictions, memory, CPU**.
- Remember it lives **in your VPC**: your laptop cannot reach it directly (use a bastion, SSM port forwarding, or a VPN).

See the Caching, Redis and Rate Limits course for patterns.`, 4),
          lesson(G4, "aws-cloudfront-cdn", "CloudFront: the CDN", "Fast, cached delivery from edge locations.", ["AWS", "CDN", "Caching"],
`**CloudFront** caches your content at **edge locations** worldwide, so users fetch from nearby.

- An **origin** is where content comes from: an **S3 bucket** (static site, assets) or your **ALB/API**.
- A **distribution** has behaviours that map URL paths to origins and **cache policies** (TTL, which headers/cookies/query strings are part of the cache key).
- Use **Origin Access Control** so the S3 bucket stays **private** and only CloudFront can read it.
- **HTTPS** with a free **ACM** certificate (certificates for CloudFront must be in **us-east-1**) and your own domain via Route 53.
- **Invalidations** purge cached paths (§/index.html§); better, give assets **fingerprinted file names** with long TTLs.
- Extras: compression, HTTP/2-3, **WAF** (web application firewall) for bot and attack protection, and edge functions for redirects and header changes.

A classic setup: **S3 + CloudFront** hosts a static site or single-page app very cheaply and with high performance.`, 4),

          // ------------------------------------------------------------------ 5. Networking
          lesson(G5, "aws-vpc-basics", "VPC: your private network", "Subnets, route tables and gateways.", ["AWS", "VPC", "Networking"],
`A **VPC (Virtual Private Cloud)** is your own isolated network inside a region, with an IP range (a **CIDR block** such as §10.0.0.0/16§).

- **Subnet**: a slice of the VPC living in **one AZ**. **Public subnet**: has a route to the **Internet Gateway**, so resources with public IPs can reach and be reached by the internet (load balancers). **Private subnet**: no direct inbound internet; for app servers, databases, caches.
- **Route table**: rules saying where traffic goes (§0.0.0.0/0 → igw-…§ for internet).
- **Internet Gateway**: the door between the VPC and the internet.
- **NAT Gateway**: lets private resources make **outbound** calls (to download packages or call third-party APIs) without being reachable from outside. It costs money per hour and per GB.
- **VPC endpoints**: private routes to AWS services (S3, SQS) so traffic does not leave the AWS network (and can avoid NAT charges).

A standard layout: **two AZs**, each with a **public** subnet (ALB, NAT) and **private** subnets (app, database).

§§§text
Internet → ALB (public subnets) → ECS tasks (private) → RDS / ElastiCache (private, isolated)
§§§`, 5),
          lesson(G5, "aws-security-groups-and-nacls", "Security groups and network ACLs", "Firewalls at the resource and subnet level.", ["AWS", "VPC", "Security"],
`**Security groups** are **stateful** firewalls attached to a resource (instance, task, database, load balancer). They contain **allow** rules only (everything not allowed is denied).

The best trick: reference **other security groups** instead of IP addresses.

§§§text
alb-sg   : inbound 443 from the internet (0.0.0.0/0)
app-sg   : inbound 5001 from alb-sg only
db-sg    : inbound 5432 from app-sg only        ← the database is unreachable from anywhere else
cache-sg : inbound 6379 from app-sg only
§§§

**Network ACLs (NACLs)** are **stateless** rules on **subnets** (allow and deny, numbered), a coarse second layer; most teams leave the defaults and rely on security groups.

Rules of thumb: open only the ports you need, **never** expose databases or caches to §0.0.0.0/0§, restrict admin access (SSH) or avoid it with **SSM Session Manager**, and review groups regularly (**VPC Flow Logs** show accepted and rejected traffic).`, 4),
          lesson(G5, "aws-route53-and-https", "DNS with Route 53 and HTTPS with ACM", "Domain names and certificates.", ["AWS", "Networking", "Security"],
`**Route 53** is AWS's DNS service: it translates names (§api.example.com§) into addresses.

- **Hosted zone**: the set of records for a domain.
- **Records**: **A / AAAA** (name to IP), **CNAME** (name to name), **Alias** (AWS-specific: points a name, even the bare domain, at an ALB, CloudFront or S3 site: free and always current), MX, TXT.
- **Routing policies**: simple, weighted (canary releases), latency-based, failover, geolocation.
- **Health checks** can remove unhealthy endpoints from DNS.

**ACM (AWS Certificate Manager)** issues **free TLS certificates** for use on ALB, CloudFront and API Gateway, validates ownership via a DNS record (automatic with Route 53) and **renews automatically**.

Typical set-up: certificate in ACM → attach to the ALB listener on 443 → redirect 80 to 443 → Route 53 **alias** record pointing the domain at the ALB. Add HSTS and keep TLS versions modern.`, 4),

          // ------------------------------------------------------------------ 6. Queues and messaging
          lesson(G6, "mq-messaging-concepts", "Messaging concepts: queues, topics and events", "Decouple the parts of a system.", ["Queues", "Architecture"],
`**Messaging** lets one part of a system hand work or news to another **without waiting** for it, and without knowing who handles it.

- A **producer** sends a **message**; a **consumer** (worker) processes it. In between sits a **broker** that stores messages safely.
- **Queue (point-to-point)**: each message is handled by **one** consumer. Used for **work**: send this email, resize this image.
- **Topic (publish/subscribe)**: each message is delivered to **every** subscriber. Used for **events**: "order placed" (billing, email and analytics all react).
- **Event stream**: an ordered, replayable log (Kinesis, Kafka).

Benefits: **faster requests** (do slow work later), **load levelling** (a spike becomes a longer queue, not an outage), **retries** and fault isolation, and **independent scaling** of producers and consumers.

Costs: **asynchrony** (the result is not instant), **at-least-once delivery** (duplicates happen: consumers must be **idempotent**), possible **reordering**, and more moving parts to monitor.`, 4, ["why-use-a-queue"]),
          lesson(G6, "sqs-basics", "Amazon SQS: the basics", "A managed message queue.", ["Queues", "SQS", "AWS"],
`**SQS (Simple Queue Service)** is a fully managed queue: no servers, practically unlimited throughput for standard queues, and you pay per request.

Life of a message:
1. A producer calls **SendMessage** (a string body up to a few hundred KB; put big payloads in **S3** and send a pointer).
2. SQS stores it **redundantly** across AZs (kept up to 14 days; default 4).
3. A consumer calls **ReceiveMessage** (use **long polling**, up to 20 s, to avoid empty responses and cost).
4. The message becomes **invisible** for the **visibility timeout** while it is processed.
5. On success the consumer calls **DeleteMessage**. If it does not, the message **reappears** and is retried.

Queue types: **Standard** (at-least-once, best-effort ordering, highest throughput) and **FIFO** (ordered per message group, de-duplication, lower throughput; name ends in §.fifo§).

Useful features: **dead-letter queues**, **delay queues** (hold a message for up to 15 min), **message attributes**, **server-side encryption**, and **batch** send/receive/delete (up to 10) to cut costs.`, 5, ["sqs-standard-vs-fifo"]),
          lesson(G6, "sqs-node-sdk", "Sending and receiving with the Node.js SDK", "A producer and a worker loop.", ["Queues", "SQS", "Node.js"],
`**Producer**

§§§js
import { SQSClient, SendMessageCommand, ReceiveMessageCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";
const sqs = new SQSClient({ region: process.env.AWS_REGION });

await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.QUEUE_URL,
  MessageBody: JSON.stringify({ type: "send-email", userId: 42 }),
}));
§§§

**Worker loop**

§§§js
while (running) {
  const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({
    QueueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 20,          // long polling
  }));
  await Promise.all(Messages.map(async (m) => {
    try {
      await handle(JSON.parse(m.Body));                              // idempotent!
      await sqs.send(new DeleteMessageCommand({ QueueUrl, ReceiptHandle: m.ReceiptHandle }));
    } catch (err) {
      logger.error({ err, id: m.MessageId }, "job failed");          // not deleted: it will reappear and retry
    }
  }));
}
§§§

Delete **only after success**; validate the message body (it is untrusted input); stop polling on **SIGTERM** and finish in-flight messages (graceful shutdown); and give the role only §sqs:SendMessage§ on producers and receive/delete on workers.`, 5),
          lesson(G6, "sqs-visibility-dlq-in-practice", "Visibility timeout, retries and dead-letter queues in practice", "Making failures safe and visible.", ["Queues", "SQS", "Reliability"],
`**Visibility timeout** (default 30 s, up to 12 hours): how long a received message is hidden from other consumers. Set it to **longer than your slowest job** (a good rule: 6× the typical processing time); for long jobs **extend it** (§ChangeMessageVisibility§) while working. Too short → duplicates while still processing; too long → slow retries after a crash.

**Retries**: SQS counts deliveries (§ApproximateReceiveCount§). A failing message simply reappears after the timeout.

**Dead-letter queue (DLQ)**: configure a **redrive policy** with §maxReceiveCount§ (for example 5). After that many failed attempts the message moves to the DLQ, so a **poison message** (one that can never succeed) does not loop forever and block capacity.

Operating the DLQ:
- **Alarm** on "messages in the DLQ > 0".
- **Inspect** why they failed (keep error details in logs with the message id).
- **Fix the bug**, then **redrive** the messages back to the source queue (a built-in console feature).
- Keep DLQ retention **longer** than the source queue.`, 5, ["sqs-visibility-timeout"]),
          lesson(G6, "sqs-fifo-and-ordering", "FIFO queues, ordering and de-duplication", "When order matters.", ["Queues", "SQS"],
`**FIFO queues** guarantee order **within a message group** and remove duplicates.

- **Message group id** (required): messages with the same group are processed **in order**, one at a time; different groups run **in parallel**. Choose the group by the thing whose order matters (an order id, a user id).
- **Deduplication**: send a **deduplication id** (or enable content-based hashing); a message with the same id within **5 minutes** is accepted but not delivered twice.
- **Throughput** is lower than standard queues (default 300 messages/s per API action, 3,000 with batching; **high-throughput mode** raises it).
- A failing message **blocks its group** until it succeeds or lands in the DLQ: a poison message can stall one group.

Use FIFO for: sequences of state changes for one entity, financial steps, "latest wins" updates. Use **standard** when order does not matter (most work queues) and design handlers to be **idempotent** anyway. Even FIFO does not remove the need for idempotency across retries and your own side effects.`, 4),
          lesson(G6, "sns-fanout-and-eventbridge", "SNS, fan-out and EventBridge", "Publish an event, many reactions.", ["Queues", "SNS", "EventBridge"],
`**SNS (Simple Notification Service)** is **pub/sub**: publish once to a **topic**, and every subscription receives a copy (email, SMS, HTTPS, Lambda, **SQS**).

**Fan-out pattern**: SNS topic → several **SQS queues**, one per consumer.

§§§text
"OrderPlaced" → SNS topic → queue: billing-worker
                          → queue: email-worker
                          → queue: analytics-worker
§§§

Each consumer has its **own queue** (with its own retries and DLQ), so a slow or failing consumer cannot affect the others. **Filter policies** let a subscriber receive only certain messages.

**EventBridge** is an **event bus** with **rules**: events from AWS services (an S3 upload, an ECS task failure) and your own apps are matched by patterns and routed to targets (Lambda, SQS, Step Functions...). It also runs **schedules** (next stage), offers a **schema registry**, **archive and replay**, and integrates SaaS partners.

Use **SQS** for work to be done, **SNS** to broadcast, **EventBridge** for routing events between services with rich filtering.`, 5),
          lesson(G6, "queue-vs-stream-vs-broker", "SQS, Kinesis, Kafka and RabbitMQ", "Choosing a messaging system.", ["Queues", "Architecture"],
`- **SQS**: simple managed **work queue**. Messages are deleted after processing; no replay. Almost no operations. The default for background jobs.
- **SNS**: managed pub/sub fan-out.
- **Kinesis Data Streams / Kafka (MSK)**: ordered, **replayable logs** divided into shards/partitions. Many consumers can read the **same data independently** and re-read history. Best for **high-volume event streams**, analytics and event sourcing. More to design and operate.
- **RabbitMQ / Amazon MQ**: a classic broker with flexible routing (exchanges, topics), acknowledgements, priorities. Useful when you need **AMQP/JMS** compatibility.
- **BullMQ (Redis)**: a job library in your app: delayed jobs, repeatable jobs, rate limits, a dashboard. Great for Node apps already using Redis, but you operate Redis and must ensure persistence.

Quick guide: background jobs → **SQS**; broadcast → **SNS + SQS**; stream of events to replay or analyse → **Kinesis/Kafka**; need rich Node job features → **BullMQ**; legacy protocol → **Amazon MQ**.`, 4),

          // ------------------------------------------------------------------ 7. Workers and scheduled jobs
          lesson(G7, "queue-worker-architecture", "Designing a queue worker", "A process that does the work, safely.", ["Queues", "Architecture", "Node.js"],
`A **worker** is a separate process (often the same code base and image as the API with a different start command) that consumes messages.

Design checklist:
- **One job type per message**, with a small JSON body (ids, not whole objects: look the data up when processing, so it is current).
- **Validate** the message (schema) before acting.
- **Idempotent** handlers: the same message twice must not send two emails or charge twice. Use a unique **job id**, an "already done" check, or an upsert.
- **Timeouts** on everything the job calls.
- **Concurrency** limits so a worker does not overwhelm the database.
- **Graceful shutdown**: stop receiving on SIGTERM, finish in-flight jobs, then exit; keep the visibility timeout longer than the grace period.
- **Structured logs** with the message id and job type; **metrics** (processed, failed, duration, age of the oldest message).
- Keep the **web API fast**: it only enqueues.

Separating the worker lets you **scale it independently** and deploy it without touching the API.`, 5, ["idempotent-workers", "background-jobs-and-queues"]),
          lesson(G7, "queue-retries-backoff-poison", "Retries, backoff and poison messages", "Fail gracefully and recover.", ["Queues", "Reliability"],
`Failures fall into two kinds:

- **Transient** (network blip, a dependency down, a deadlock): **retry** will probably work.
- **Permanent** (bad data, a bug, a deleted record): retrying **never** helps (a **poison message**).

Strategy:
- **Retry with exponential backoff and jitter**: wait 1 s, 2 s, 4 s... plus randomness. With SQS, raise the **visibility timeout** on each failure (§ChangeMessageVisibility§) to create the delay.
- **Limit attempts** (§maxReceiveCount§) and send the rest to the **DLQ**.
- **Classify errors**: for permanent failures, log the reason and **delete or dead-letter immediately** instead of retrying five times.
- Make handlers **idempotent**, because retries mean repeats.
- Use **circuit breakers** for a failing dependency so workers pause instead of burning every message's retries.
- **Alert** on queue age, DLQ depth and failure rate.

Never retry forever, and never swallow errors silently: a hidden failure is worse than a visible one.`, 4),
          lesson(G7, "queue-scaling-workers", "Scaling workers by queue depth", "Match capacity to the backlog.", ["Queues", "Scaling"],
`The right number of workers depends on **how much is waiting**.

Useful metrics (CloudWatch): **ApproximateNumberOfMessagesVisible** (backlog), **ApproximateAgeOfOldestMessage** (how late you are), **NumberOfMessagesReceived**.

Approaches:
- **ECS service auto scaling** with a target such as "**backlog per task** = 100 messages": add tasks when the queue grows, remove them when it drains (scale to a **minimum** of 0 or 1).
- **Lambda with an SQS trigger**: AWS polls for you and scales Lambda concurrency with the queue, with **batch size**, a **maximum concurrency** setting to protect the database, and **partial batch failure** reporting (only failed messages return).
- **Scheduled scaling** for predictable peaks.

Limits to respect: the **database connections**, third-party **rate limits**, and downstream capacity. Sometimes the right answer is to **slow the workers** (a concurrency cap), accept a longer queue, and keep the system healthy. Alarm on **age of oldest message** rather than depth: it measures what users feel.`, 4),
          lesson(G7, "lambda-sqs-triggers", "Processing SQS messages with Lambda", "No worker servers to run.", ["Queues", "Lambda", "SQS"],
`Connect an SQS queue to a Lambda function with an **event source mapping**: Lambda polls the queue, invokes your function with a **batch** of messages, and **deletes** them when the function succeeds.

§§§js
export const handler = async (event) => {
  const failures = [];
  for (const record of event.Records) {
    try {
      await handle(JSON.parse(record.body));
    } catch (err) {
      console.error("failed", record.messageId, err);
      failures.push({ itemIdentifier: record.messageId });     // partial batch response
    }
  }
  return { batchItemFailures: failures };                      // only these return to the queue
};
§§§

Settings to know: **batch size** (1-10,000 for standard queues), **batching window**, **maximum concurrency** (cap parallel invocations to protect downstream systems), and set the queue's **visibility timeout to at least 6× the function timeout**. Configure a **DLQ on the queue** (not on the function) for failed messages.

Good for modest, spiky workloads. For steady heavy processing, long jobs (over 15 minutes) or special runtimes, a container worker may be simpler and cheaper.`, 4),
          lesson(G7, "cron-expressions", "Cron expressions", "The little language for schedules.", ["Cron", "Basics"],
`A **cron expression** says **when** to run something. The classic Unix form has **five fields**:

§§§text
┌ minute (0-59)
│ ┌ hour (0-23)
│ │ ┌ day of month (1-31)
│ │ │ ┌ month (1-12)
│ │ │ │ ┌ day of week (0-6, Sunday = 0)
* * * * *

0 3 * * *       every day at 03:00
*/15 * * * *    every 15 minutes
0 9 * * 1-5     09:00 on weekdays
0 0 1 * *       midnight on the 1st of every month
30 2 * * 0      02:30 every Sunday
§§§

Symbols: §*§ any, §,§ a list (§1,15§), §-§ a range, §/§ a step (§*/5§).

**AWS differences**: EventBridge cron has **six fields** (adds a year) and uses §?§ for "no specific value": §cron(0 3 * * ? *)§. EventBridge also has **rate expressions**: §rate(5 minutes)§.

Watch the **time zone** (servers usually use UTC; daylight saving causes skipped or doubled runs for local-time schedules) and avoid scheduling everything at the top of the hour.`, 4),
          lesson(G7, "cron-in-app-and-pitfalls", "Cron inside a Node app, and its pitfalls", "node-cron is easy; production is not.", ["Cron", "Node.js"],
`§§§js
import cron from "node-cron";

cron.schedule("0 3 * * *", async () => {
  await purgeExpiredSessions();
}, { timezone: "UTC" });
§§§

It works for one server, but breaks down as soon as you grow:

- **Several instances = several runs**: three copies of the app each fire the job (**cron-multiple-instances**). Fix with a single scheduler, or a **distributed lock**.
- **Restarts and deploys**: a job scheduled at 03:00 is **missed** if the process is down then; nothing remembers.
- **Overlap**: if a run is slower than the interval, runs pile up. Guard with a "running" flag or lock.
- **Competes with request handling**: a heavy job on the same process blocks the **event loop** and slows the API.
- **No history**: no record of success or failure unless you add it.

Better: keep the schedule **outside** the web process (EventBridge Scheduler, a scheduled container task, a separate scheduler service), and have the schedule only **enqueue** a job that a worker performs.`, 4, ["cron-in-node", "cron-multiple-instances"]),
          lesson(G7, "cron-eventbridge-scheduler", "Scheduling on AWS: EventBridge Scheduler", "A managed, reliable cron.", ["Cron", "AWS", "EventBridge"],
`**EventBridge Scheduler** is a managed scheduler (it supersedes older "scheduled rules"). You create a **schedule** with an expression and a **target**, and AWS invokes it reliably, with no server of yours running.

- **Expressions**: §cron(...)§, §rate(...)§, or a **one-time** §at(2026-12-01T09:00:00)§.
- **Time zone** support (so 09:00 means 09:00 Europe/London, with daylight saving handled).
- **Targets**: **Lambda**, **SQS** (send a message), **ECS RunTask** (start a container), Step Functions, SNS, and 270+ API actions.
- **Retries and a DLQ** for failed invocations; **flexible time windows** to spread load.
- Needs an **IAM role** allowing the scheduler to call the target.

§§§text
Schedule "purge-expired" cron(0 3 * * ? *) UTC → target: SQS queue prephub-jobs, body {"type":"purge-expired"}
                                                     → a worker does the work
§§§

Sending the tick to **SQS** is a robust pattern: the schedule stays tiny, the work gets **retries and a DLQ** for free, and only one worker handles each tick.`, 4),
          lesson(G7, "cron-scheduled-containers-and-lambda", "Where the scheduled work runs", "Lambda, Fargate tasks or your worker.", ["Cron", "AWS", "Compute"],
`Three good places for the actual job, behind an EventBridge schedule:

1. **Lambda**: for short jobs (under 15 minutes). No servers, pay per run. Example: send a daily summary, call an API, clean a table.
2. **ECS Fargate scheduled task** (§RunTask§): for **longer or heavier** jobs, or code that needs the full application image (an import, a report, a data migration). A task starts, runs, and **stops**; you pay only while it runs.
3. **Your existing worker via SQS**: the schedule sends a message; the always-on worker handles it. Simplest when a worker already exists.

Choose by **duration, memory and dependencies**. In every case:
- Give the job its **own IAM role** with minimal permissions.
- Make it **idempotent** (a repeat or a late run must be safe).
- Log a clear **start, finish and result**, and alarm on failures.
- Mind **database load**: schedule heavy jobs for quiet hours and cap concurrency.`, 4),
          lesson(G7, "cron-one-run-only", "Making sure a job runs only once", "Locks, unique ids and single schedulers.", ["Cron", "Reliability"],
`Duplicates come from several app copies, retries, and overlapping runs. Ways to ensure **one effective run**:

- **One scheduler**: let EventBridge (or one dedicated process) own the schedule, not every app instance.
- **Queue + one consumer per message**: a tick becomes a message; SQS gives it to a single worker at a time.
- **Distributed lock**: before starting, acquire a lock; skip if it is held.
  - Redis: §SET job:purge <token> NX PX 600000§ (release only your own token).
  - PostgreSQL: **advisory lock** §SELECT pg_try_advisory_lock(12345)§ or a row with a **unique constraint** per run (§job_runs(job, run_date)§).
- **Idempotent work**: even if it runs twice, the second run changes nothing (delete rows older than X is naturally safe; "send the digest" needs a "sent" marker per day).
- **Bounded lock lifetime**: a TTL so a crashed run does not block forever.

Prefer **making the work idempotent** over trusting locks alone, because locks can expire mid-run.`, 4, ["cron-multiple-instances"]),
          lesson(G7, "cron-job-patterns", "Common scheduled jobs and how to write them", "Cleanup, retention, digests and refreshes.", ["Cron", "Design"],
`Typical jobs in a content app:

- **Purge expired data**: sessions, password-reset and invite tokens. Delete in **batches** (§DELETE ... WHERE expires_at < now() LIMIT 1000§ repeated) so you do not hold long locks.
- **Retention**: delete or archive old audit rows or logs after N days (respect legal requirements; archive to S3 first if needed).
- **Digests and reminders**: "weekly new questions" email. Query what is new since the **last successful run**, send, then record success; idempotent per user and period.
- **Scheduled publishing**: publish entries whose date has arrived.
- **Refreshing derived data**: rebuild search indexes, recompute counters, warm caches.
- **Backups and health sweeps**.

Write each job as a **plain function** you can also call from a test or a script, **log counts** ("deleted 340 sessions"), process **in batches with limits**, and design for **catching up** after downtime (use "since the last run" or "everything overdue", not "exactly yesterday").`, 4, ["typical-cron-jobs"]),
          lesson(G7, "cron-monitoring", "Monitoring scheduled jobs", "A job that silently stops is the worst kind of failure.", ["Cron", "Operations"],
`Cron failures are invisible by default: nothing runs, nobody notices until the damage shows up. Watch for **both** failures and **absence**.

- **Success and failure logs** with duration and counts, in structured form.
- **Alarms** on errors (CloudWatch metric filter on the log, or Lambda **Errors** metric) and on **DLQ messages**.
- **Heartbeat / dead-man's-switch**: the job pings a monitoring URL (Healthchecks.io, CloudWatch custom metric) when it **succeeds**; if no ping arrives within the expected window, **alert**. This catches "the schedule stopped" and "the job hung".
- **Duration trends**: a job taking longer each week will eventually overlap itself.
- **Record runs** in a table or metrics (last success time) and show it on an admin page.
- **Test** the schedule in a non-production environment, including daylight-saving boundaries.

Make alerts **actionable**: say which job, what failed, and where to look.`, 4),

          // ------------------------------------------------------------------ 8. Operating on AWS
          lesson(G8, "aws-cloudwatch", "CloudWatch: logs, metrics and alarms", "See what your system is doing.", ["AWS", "Monitoring", "Operations"],
`**CloudWatch** is AWS's monitoring service.

- **Logs**: containers write to **stdout/stderr** and the awslogs driver ships them to a **log group**; Lambda logs automatically. Set a **retention period** (logs cost money forever by default). **Logs Insights** queries them (§filter @message like /ERROR/ | stats count() by bin(5m)§).
- **Metrics**: numbers over time. AWS services publish many (CPU, queue depth, 5xx count, latency). Publish **custom metrics** for business signals (jobs processed).
- **Alarms**: watch a metric against a threshold and trigger an action: notify **SNS** (email/chat), scale, or run automation. Alarm on **symptoms** (error rate, latency, queue age), not noise.
- **Dashboards** for the key signals: the four golden signals, **latency, traffic, errors, saturation**.
- Companions: **X-Ray / OpenTelemetry** for tracing, **CloudTrail** for an audit of API calls (who changed what), **Config** for configuration compliance.

Use **structured JSON logs** with a request id so one request can be followed across services.`, 5, ["rest-observability"]),
          lesson(G8, "aws-cost-management", "Understanding and controlling cost", "Pay for what you need.", ["AWS", "Cost"],
`AWS bills for usage, so design with cost in mind.

Common cost drivers: **always-on compute** (oversized instances), **NAT gateway** hours and data, **data transfer out** (and cross-AZ/region traffic), **storage that grows** (logs, snapshots, S3 versions), **unused resources** (idle load balancers, unattached volumes, forgotten databases), and **provisioned capacity** nobody uses.

Levers:
- **Right-size** instances using metrics; use **auto scaling**; scale non-production to zero at night.
- **Savings Plans / Reserved Instances** for steady baseline; **Spot** for fault-tolerant work.
- **Lifecycle rules** and log **retention** limits.
- **Serverless** for spiky or rare workloads.
- **VPC endpoints** for S3/SQS to avoid NAT data charges.
- **Tag everything** and use **Cost Explorer** and **Budgets** with alerts; review monthly.

Treat cost as a **metric** with an owner, like latency or errors.`, 4),
          lesson(G8, "aws-infrastructure-as-code", "Infrastructure as code", "Define your cloud in files, not by clicking.", ["AWS", "DevOps"],
`Clicking in the console does not scale: nobody remembers what was changed, and environments drift apart. **Infrastructure as code (IaC)** describes resources in files kept in git.

- **CloudFormation**: AWS-native, YAML/JSON templates in **stacks**.
- **AWS CDK**: write infrastructure in **TypeScript** (or Python...) which generates CloudFormation. Natural for TypeScript teams.
- **Terraform / OpenTofu**: a popular multi-cloud tool with its own language (HCL) and a **state file** (store it remotely and lock it).
- **SAM / Serverless Framework**: shorthand for Lambda-centred apps.

§§§ts
// CDK: a queue with a dead-letter queue
const dlq = new sqs.Queue(this, "JobsDlq", { retentionPeriod: Duration.days(14) });
new sqs.Queue(this, "Jobs", { visibilityTimeout: Duration.seconds(120), deadLetterQueue: { queue: dlq, maxReceiveCount: 5 } });
§§§

Benefits: **reviewable** changes (pull requests), **repeatable** environments (dev, staging, prod from the same code), **rollback**, documentation by construction. Keep secrets out of templates, and separate state per environment.`, 4),
          lesson(G8, "aws-ci-cd-deploy", "Deploying to AWS", "From a git push to running containers.", ["AWS", "DevOps", "Docker"],
`A typical pipeline for a containerised Node app:

1. **Push** to git → **CI** (GitHub Actions, CodePipeline) runs lint, type check and tests.
2. **Build** the Docker image and tag it with the **commit SHA**; **push** to **ECR**.
3. **Deploy**: update the ECS task definition to the new image; ECS performs a **rolling update** (or blue/green with CodeDeploy), waiting for **health checks** before sending traffic and stopping old tasks.
4. **Migrate** the database as a controlled step (backwards-compatible changes first, so old and new code both work during the roll-out).
5. **Smoke test** and watch alarms; **roll back** by redeploying the previous image.

Security: the pipeline authenticates to AWS with **OIDC** (assume a role: no stored access keys) and has only deploy permissions. Keep **separate environments** (staging mirrors production), use **immutable image tags** (not §latest§), and make deployments **boring and frequent**.`, 4, ["dockerfile-best-practices"]),
          lesson(G8, "aws-well-architected", "The Well-Architected pillars", "A checklist for good cloud design.", ["AWS", "Architecture"],
`AWS's **Well-Architected Framework** groups good practice into six pillars. Use them as review questions:

1. **Operational excellence**: Is everything automated, observable and recoverable? Do we learn from incidents?
2. **Security**: least privilege, encryption, network isolation, audit logs, no secrets in code.
3. **Reliability**: multiple AZs, health checks, retries and timeouts, backups **and tested restores**, queues to absorb spikes.
4. **Performance efficiency**: the right compute and data store for the workload; caching; scaling.
5. **Cost optimisation**: right-sizing, no waste, visibility.
6. **Sustainability**: efficient use of resources.

Interview-friendly summary: *design for failure* (everything fails eventually), *decouple* components (queues, events), *scale horizontally* with stateless services, *secure every layer*, and *automate everything*.`, 3),

          // ------------------------------------------------------------------ 9. In PrepHub
          lesson(G9, "prephub-queue-today-and-sqs-plan", "PrepHub: today's in-process queue and the move to SQS", "What exists now, and what replaces it.", ["Queues", "SQS", "Architecture"],
`**Today:** background work (password-reset and invite emails, audit events) goes through an **in-process job queue** built behind an **adapter interface**. It has retries with backoff, a dead-letter list and a jobs page in the admin console. Its limits are known: **jobs are lost if the process dies**, counters reset on restart, and the email provider only logs.

**Plan (roadmap Phase 7 and 11):** keep the same **enqueue interface** and add a durable driver:
- A **BullMQ (Redis)** or **SQS** adapter, with a **standard queue + DLQ** and a worker process using the same image with a different command.
- Producers (the API) send small messages (§{ type: "send-reset-email", userId }§); the worker looks up current data, sends the email through **SES**, and writes audit rows.
- **Idempotent handlers** (a job id per message), graceful shutdown, structured logs and an alarm on the DLQ and on the age of the oldest message.

Because the code depends on the **adapter**, the swap touches one module, which is exactly why the pattern was used.`, 4, ["background-jobs-and-queues", "queue-worker-architecture"]),
          lesson(G9, "prephub-scheduled-jobs-plan", "PrepHub: the scheduled jobs it needs", "Cron candidates for this project.", ["Cron", "Design"],
`Jobs this project will schedule (roadmap Phase 7):

- **Purge expired sessions and tokens**: refresh tokens, password-reset and invite tokens past their expiry. Batched deletes at a quiet hour.
- **Audit retention**: archive or delete audit rows older than the retention period (the audit table is append-only through a trigger, so retention needs a deliberate, controlled path, for example partitioning or an archive-then-drop job with a documented exception).
- **Daily or weekly digest** of new questions for subscribers (when learner accounts exist).
- **Scheduled publishing** of entries with a future date.
- **Rebuilding search data or warming caches** after large imports.

Design: an **EventBridge schedule** sends a tick to the queue, the **worker** runs the idempotent job and logs counts, a **lock or unique run record** prevents double runs, and an alarm fires if the heartbeat does not arrive. Content **imports** (Markdown/JSON) will use the same worker as long-running jobs.`, 4, ["cron-job-patterns", "typical-cron-jobs"]),
          lesson(G9, "prephub-aws-deployment-plan", "PrepHub: the AWS deployment plan", "How the pieces would map onto AWS.", ["AWS", "Architecture", "Docker"],
`Target architecture (roadmap Phases 10 and 11):

- **Web (Next.js)** and **API (Express)** as two **Docker images** on **ECS Fargate**, behind an **Application Load Balancer** with an ACM certificate and a Route 53 alias record. The ALB routes the site and (if desired) the API; the site keeps proxying §/api/*§ to the API.
- **Worker** service: same API image, different command, scaled by queue depth.
- **PostgreSQL on RDS** (Multi-AZ, private subnets, backups), **ElastiCache Redis** for cache, sessions and rate limits.
- **S3 + CloudFront** for uploaded images and static assets, with presigned uploads.
- **SQS** (with a DLQ) for jobs; **EventBridge Scheduler** for cron.
- **Secrets Manager** for database and signing secrets; one **IAM task role** per service, least privilege; **security groups** chained ALB → app → database/cache.
- **CloudWatch** logs, metrics, alarms and dashboards; **CI/CD** with OIDC from GitHub Actions to ECR/ECS.
- **IaC** (CDK or Terraform) for all of it, with **staging** and **production** environments.

This is the plan, not yet built: the earlier stages of this course are the map for each piece.`, 5, ["aws-choosing-compute", "aws-vpc-basics"]),
        ],
      },
    ],
  },
];
