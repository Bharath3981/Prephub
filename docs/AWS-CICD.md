# CI/CD: GitHub Actions to ECS

A push to `main` deploys the part that changed:

| Change in | Workflow | What it does |
|---|---|---|
| `apps/api/**` | `.github/workflows/deploy-api.yml` | type check and tests (`test-api.yml`) → build API image → push to ECR → run migrations if `apps/api/prisma` changed → new task definition revision → update service → wait until stable |
| `apps/web/**` | `.github/workflows/deploy-web.yml` | type check and tests (`test-web.yml`) → build web image (pre-renders with data from the live API) → push to ECR → new revision → update service → wait until stable |

Both can also be started by hand: GitHub → **Actions** → pick the workflow → **Run workflow**. The API one has a
"run migrations" checkbox.

```
git push ──► GitHub Actions ──OIDC──► IAM role prephub-github-deploy
                │
                ├─ docker build (ARM64) ──► ECR prephub/api:<commit SHA>
                ├─ (prisma changed) ──► ECS run-task prephub-migrate ──► exit 0?
                └─ register task definition revision ──► update service ──► wait for stable (circuit breaker rolls back)
```

## Design choices

- **No AWS keys in GitHub.** GitHub's OIDC provider gives each job a signed token; AWS trusts tokens from this repository's
  `main` branch for one role, and hands back credentials that last one hour.
- **Image tag = commit SHA.** Unique, works with the immutable ECR repositories, and every running task can be traced to
  the exact commit.
- **The task definition is not stored in git.** The workflow downloads the current revision, swaps only the image and
  registers the next revision, so settings changed in the console (environment, secrets, health checks) are kept.
- **Migrations before the new code**, and only when `apps/api/prisma` changed: the migrate task also imports content,
  which should not run on every deploy. If it fails, the API is not deployed. Migrations must stay backward compatible,
  because old and new tasks run side by side during a rolling update.
- **ARM64 runner** (`ubuntu-24.04-arm`), because the tasks run on Graviton. If that runner is not available for this
  repository, set the repository variable `RUNNER` to `ubuntu-latest`; QEMU then emulates ARM64 (slower builds).
- **The web build reads data through API Gateway** (`SITE_URL`). API Gateway throttling applies to the build too, so a
  low stage limit can make the build fail with `429`.

## One-time setup

### 1. OIDC identity provider (IAM)

IAM → **Identity providers** → **Add provider**:

| Field | Value |
|---|---|
| Provider type | OpenID Connect |
| Provider URL | `https://token.actions.githubusercontent.com` |
| Audience | `sts.amazonaws.com` |

### 2. Role `prephub-github-deploy` (IAM)

IAM → **Roles** → **Create role** → **Web identity** → provider `token.actions.githubusercontent.com`, audience
`sts.amazonaws.com`, GitHub organization `Bharath3981`, repository `Prephub`, branch `main` → skip permissions → name
`prephub-github-deploy` → **Create role**.

Check the trust policy (role → **Trust relationships**). It must limit the role to this repository and branch:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::860245874644:oidc-provider/token.actions.githubusercontent.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:Bharath3981/Prephub:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

Then **Add permissions → Create inline policy → JSON**, name `prephub-deploy`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EcrLogin",
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Sid": "EcrPush",
      "Effect": "Allow",
      "Action": [
        "ecr:BatchCheckLayerAvailability",
        "ecr:BatchGetImage",
        "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage",
        "ecr:DescribeImages"
      ],
      "Resource": "arn:aws:ecr:ap-southeast-2:860245874644:repository/prephub/*"
    },
    {
      "Sid": "TaskDefinitions",
      "Effect": "Allow",
      "Action": ["ecs:DescribeTaskDefinition", "ecs:RegisterTaskDefinition"],
      "Resource": "*"
    },
    {
      "Sid": "Services",
      "Effect": "Allow",
      "Action": ["ecs:DescribeServices", "ecs:UpdateService"],
      "Resource": "arn:aws:ecs:ap-southeast-2:860245874644:service/prephub/*"
    },
    {
      "Sid": "MigrateTask",
      "Effect": "Allow",
      "Action": ["ecs:RunTask", "ecs:DescribeTasks"],
      "Resource": "*",
      "Condition": { "ArnEquals": { "ecs:cluster": "arn:aws:ecs:ap-southeast-2:860245874644:cluster/prephub" } }
    },
    {
      "Sid": "PassExecutionRole",
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::860245874644:role/ecsTaskExecutionRole",
      "Condition": { "StringEquals": { "iam:PassedToService": "ecs-tasks.amazonaws.com" } }
    }
  ]
}
```

Why each part: ECR login and push for the three repositories; register revisions; update only services in the
`prephub` cluster; run and watch the migrate task in that cluster; `iam:PassRole` lets the new revision keep using
`ecsTaskExecutionRole` (ECS needs it to pull images and read SSM secrets).

Copy the role ARN: `arn:aws:iam::860245874644:role/prephub-github-deploy`.

### 3. Repository variables (GitHub)

GitHub → repository → **Settings → Secrets and variables → Actions → Variables** tab → **New repository variable**:

| Name | Value |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | `arn:aws:iam::860245874644:role/prephub-github-deploy` |
| `RUNNER` | only if ARM runners are not available: `ubuntu-latest` |

A variable, not a secret: the role ARN is not sensitive, because only this repository's `main` branch can assume it.

### 4. API Gateway throttling

The web build fetches many pages at once through API Gateway. Keep the stage default limit high enough (for example
rate 200, burst 400), or put the strict limit only on the `GET /api/v1/delivery/{proxy+}` route.

## Day to day

- Push to `main` → GitHub → **Actions** shows the run; each step has its own log.
- A failed deployment: the ECS circuit breaker rolls the service back to the last working revision, and the workflow
  fails at "wait until stable".
- Roll back by hand: ECS → service → **Update service** → pick an older revision of the task definition.
- Every deployment adds an image to ECR (storage is paid). Add an ECR lifecycle rule later, for example keep the last
  20 images.
