# AWS Docker commands

Copy-paste commands to build the PrepHub images and push them to ECR. Run them from the repository root.

| Image | Built from | ECR repository | Runs on ECS as |
|---|---|---|---|
| API | `apps/api` (last stage, `runner`) | `prephub/api` | service (always on, port 5001) |
| Migrate | `apps/api` (stage `tools`) | `prephub/migrate` | one-off task (migrations + content import, then stops) |
| Web | `apps/web` | `prephub/web` | service (always on, port 3000) |

Account `860245874644`, region `ap-southeast-2`, CLI profile `prephub`. The ECR repositories use **immutable tags**: every
push needs a **new** version number. Images are built on an Apple Silicon Mac, so they are **arm64**; the task
definitions must use **Linux/ARM64**.

## 0. Once per terminal session

```bash
aws login --profile prephub
```

```bash
export ECR=860245874644.dkr.ecr.ap-southeast-2.amazonaws.com
```

Docker login to ECR (the token lasts 12 hours):

```bash
aws ecr get-login-password --region ap-southeast-2 --profile prephub | docker login --username AWS --password-stdin $ECR
```

Check which tags already exist, so you pick the next free one:

```bash
aws ecr describe-images --repository-name prephub/api --profile prephub --query 'imageDetails[].imageTags[]' --output text
```

(Use `prephub/web` or `prephub/migrate` for the other repositories.)

## 1. API image

Set the version (next free tag):

```bash
export API_VERSION=0.1.3
```

Build:

```bash
docker build -t prephub-api:latest apps/api
```

Tag and push:

```bash
docker tag prephub-api:latest $ECR/prephub/api:$API_VERSION
```

```bash
docker push $ECR/prephub/api:$API_VERSION
```

Then: new revision of task definition `prephub-api` with the new image tag, and **Update service** (pick the new
revision, tick **Force new deployment**).

## 2. Migrate image

Only needed when there is a new Prisma migration or new content to import. Refresh the content export first (local
Postgres must be running):

```bash
yarn --cwd apps/api db:export
```

```bash
export MIGRATE_VERSION=0.1.1
```

Build (note `--target tools`):

```bash
docker build --target tools -t prephub-migrate:latest apps/api
```

```bash
docker tag prephub-migrate:latest $ECR/prephub/migrate:$MIGRATE_VERSION
```

```bash
docker push $ECR/prephub/migrate:$MIGRATE_VERSION
```

Then: new revision of task definition `prephub-migrate` with the new tag, and **Run new task** (Fargate, security group
`prephub-app`, public IP on). Success = the task stops with **exit code 0**.

## 3. Web image

The web build is different: Next.js pre-renders pages during the build, so the build must reach a running API, and the
`/api` rewrites are fixed at build time.

| Build argument | Value | Why |
|---|---|---|
| `API_URL` | `http://API_TASK_PUBLIC_IP:5001` | the build runs on your Mac and fetches real data from the AWS API |
| `API_REWRITE_URL` | `http://api.prephub.local:5001` | where `/api/*` is forwarded when the web task runs inside the VPC |
| `SITE_URL` | public address of the site | sitemap, canonical links; becomes the CloudFront URL later |

Requirements: the API service is running, and `prephub-app` has an inbound rule for port 5001 from **My IP**.

Find the API task's public IP (it changes whenever the task is replaced):

```bash
TASK=$(aws ecs list-tasks --cluster prephub --service-name prephub-api-service-dynwe0cg --profile prephub --query 'taskArns[0]' --output text)
ENI=$(aws ecs describe-tasks --cluster prephub --tasks $TASK --profile prephub --query "tasks[0].attachments[0].details[?name=='networkInterfaceId'].value" --output text)
export API_IP=$(aws ec2 describe-network-interfaces --network-interface-ids $ENI --profile prephub --query 'NetworkInterfaces[0].Association.PublicIp' --output text)
echo $API_IP
```

Check the build can reach it:

```bash
curl http://$API_IP:5001/health/ready
```

```bash
export WEB_VERSION=0.1.1
```

Build:

```bash
docker build -t prephub-web:latest --build-arg API_URL=http://$API_IP:5001 --build-arg API_REWRITE_URL=http://api.prephub.local:5001 --build-arg SITE_URL=http://localhost:3000 apps/web
```

```bash
docker tag prephub-web:latest $ECR/prephub/web:$WEB_VERSION
```

```bash
docker push $ECR/prephub/web:$WEB_VERSION
```

Then: new revision of task definition `prephub-web` with the new tag, and **Update service**.

## 4. Checks

What is built locally (name, ID, age):

```bash
docker images | grep prephub
```

Architecture of an image (must be `arm64`):

```bash
docker image inspect prephub-api:latest --format '{{.Architecture}}'
```

Confirm the web rewrites point inside the VPC:

```bash
docker run --rm prephub-web:latest grep -o 'api.prephub.local:5001/api/[^"]*' .next/routes-manifest.json
```

## Common mistakes

| Symptom | Cause | Fix |
|---|---|---|
| `tag invalid: The image tag '...' already exists` | Immutable repository, tag reused | Use the next version number |
| `no basic auth credentials` / `authorization token has expired` | ECR login is older than 12 hours | Run the ECR login command again |
| The service runs old code after a push | The wrong local image was tagged (`prephub/api` vs `prephub-api`) | Tag from `prephub-*:latest`, check the image ID |
| `exec format error` on ECS | Task definition is X86_64 | Use Linux/ARM64, or build with `--platform linux/amd64` |
| Web build fails fetching data | The API is not reachable from your Mac | Check `$API_IP`, the 5001 rule for My IP, and that the API task is running |
