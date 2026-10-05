import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started with containers";
const G2 = "2. Images and Dockerfiles";
const G3 = "3. Running containers";
const G4 = "4. Docker Compose";
const G5 = "5. Environment configuration";
const G6 = "6. Secrets";
const G7 = "7. Containers in production";
const G8 = "8. Troubleshooting";
const G9 = "9. Docker and config in PrepHub";

/** Docker and environment configuration from zero, in learning order. */
export const dockerBasics: CategoryDef[] = [
  {
    slug: "docker-configs",
    name: "Docker & Environment Configs",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn Docker, Docker Compose and environment configuration from the basics, in order, then see the plan for PrepHub.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "docker-what-are-containers", "What are containers, and why use them?", "Package an app with everything it needs so it runs the same everywhere.", ["Docker", "Basics"],
`"It works on my machine" is the classic problem: different Node versions, missing libraries, different settings. A **container** packages your app **together with its runtime, libraries and files**, so it behaves the same on your laptop, in CI and in production.

A container is an **isolated process** on a shared operating-system kernel. Linux features do the isolating: **namespaces** (its own view of processes, network and files) and **cgroups** (limits on CPU and memory).

Benefits:
- **Reproducible**: the same image everywhere.
- **Portable**: runs on any machine with a container runtime.
- **Lightweight and fast**: starts in about a second; many per machine.
- **Isolated**: two apps with conflicting dependencies can coexist.
- **Easy to deploy and scale**: start more copies of an image.

**Docker** is the most popular tool for building and running containers. The standard (OCI) means other tools (Podman, containerd) can run the same images.`, 4, ["container-vs-vm"]),
          lesson(G1, "docker-containers-vs-vms", "Containers versus virtual machines", "Share the kernel, or bring a whole operating system.", ["Docker", "Basics"],
`§§§text
Virtual machines                   Containers
App A | App B                      App A | App B
Guest OS | Guest OS                Libs  | Libs
Hypervisor                         Container runtime (Docker)
Host OS + hardware                 Host OS (one kernel) + hardware
§§§

- A **VM** includes a **full guest operating system** on a hypervisor: strong isolation, but gigabytes in size and minutes to boot.
- A **container** shares the **host's kernel** and isolates only the process: megabytes, starts in a second, much denser.

Trade-offs: containers are lighter and faster but isolate **less strongly** than VMs (a kernel bug affects all). They also run the **host's kernel type**: Linux containers need a Linux kernel, so Docker Desktop on Mac/Windows quietly runs a small Linux VM underneath.

In practice they combine: containers run **inside** VMs (an ECS cluster on EC2, or Fargate's hidden micro-VMs), giving density plus isolation.`, 3, ["container-vs-vm"]),
          lesson(G1, "docker-install-first-container", "Installing Docker and running your first container", "Docker Desktop, hello-world and a web server.", ["Docker", "Basics"],
`Install **Docker Desktop** (Mac, Windows) or **Docker Engine** (Linux), then check:

§§§bash
docker version
docker run hello-world            # downloads a tiny image and runs it
§§§

Run something useful: a web server on your machine.

§§§bash
docker run -d --name web -p 8080:80 nginx
# -d  detached (background)    --name  a friendly name
# -p 8080:80  host port 8080 → container port 80
curl http://localhost:8080        # the nginx welcome page
docker ps                         # running containers
docker logs web
docker stop web && docker rm web
§§§

What happened: Docker **pulled** the §nginx§ image (if not already present), **created** a container from it, and **started** it with port 80 published on 8080. When the main process stops, the container stops.

Everything you do with Docker is a variation of: **pull an image, run a container, look at it, stop and remove it**.`, 4),
          lesson(G1, "docker-images-and-containers", "Images and containers", "A read-only template versus a running instance.", ["Docker", "Basics"],
`- An **image** is a **read-only package**: a filesystem (OS files, runtime, your code) plus metadata (default command, ports). It is built in **layers**. Images do not run.
- A **container** is a **running (or stopped) instance** of an image, with a thin **writable layer** on top, its own processes, network and environment.

An analogy: an **image is a class**, a **container is an object** created from it. One image can start many containers.

Key facts:
- Changes made **inside** a container's filesystem are **lost** when the container is removed. Persist data with **volumes** (stage 3).
- Containers should be **ephemeral**: you must be able to delete and recreate them at any time.
- Images are identified by **name:tag** (§node:22-alpine§) and by an immutable **digest** (§sha256:…§).
- One container should run **one main process** (a web server, a worker), not a whole mini-server.

Check with: §docker images§ (images), §docker ps -a§ (all containers).`, 4, ["image-vs-container"]),
          lesson(G1, "docker-cli-essentials", "Essential Docker commands", "The ones you use every day.", ["Docker", "Tooling"],
`§§§bash
docker pull node:22-alpine           # download an image
docker images                        # list local images
docker run [options] IMAGE [cmd]     # create + start a container
docker ps  /  docker ps -a           # running  /  all containers
docker stop NAME  /  docker start NAME  /  docker restart NAME
docker rm NAME                       # remove a stopped container   (-f to force)
docker rmi IMAGE                     # remove an image
docker logs -f NAME                  # follow the output
docker exec -it NAME sh              # open a shell inside a running container
docker inspect NAME                  # full details as JSON (IPs, mounts, env)
docker stats                         # live CPU / memory use
docker build -t my-app:1.0 .         # build an image from the Dockerfile in this folder
docker system prune                  # clean up unused data (careful)
§§§

Handy run options: §-d§ (background), §-it§ (interactive terminal), §--rm§ (delete when it exits: good for one-off commands), §-p host:container§, §-e KEY=value§, §-v volume:/path§, §--name§, §--network§.

Get help anywhere with §docker <command> --help§.`, 4),
          lesson(G1, "docker-registries", "Registries and Docker Hub", "Where images are stored and shared.", ["Docker", "Tooling"],
`A **registry** stores images. **Docker Hub** is the default public one; clouds provide private ones: **Amazon ECR**, Google Artifact Registry, Azure Container Registry, GitHub Container Registry.

An image name has parts: §registry/namespace/name:tag§.

§§§text
node:22-alpine                                      → Docker Hub, official image "node", tag 22-alpine
ghcr.io/acme/api:1.4.2                              → GitHub registry
123456789012.dkr.ecr.eu-west-1.amazonaws.com/api:7f3a9c1    → a private ECR repository
§§§

§§§bash
docker login <registry>
docker tag my-app:1.0 myrepo/my-app:1.0     # give it a registry-qualified name
docker push myrepo/my-app:1.0
docker pull myrepo/my-app:1.0
§§§

Tips: prefer **official** or **verified publisher** images, **pin versions**, scan images for vulnerabilities, and use **private registries** with access control for your own code. Docker Hub applies **pull rate limits** to anonymous users, so CI usually authenticates or mirrors images.`, 4),

          // ------------------------------------------------------------------ 2. Images and Dockerfiles
          lesson(G2, "docker-dockerfile-basics", "Writing a Dockerfile", "The recipe that builds an image.", ["Docker", "Dockerfile"],
`A **Dockerfile** is a text file of instructions. Each one adds a layer.

§§§dockerfile
FROM node:22-alpine              # start from a base image
WORKDIR /app                     # set the working folder (created if needed)
COPY package.json yarn.lock ./   # copy files from your machine into the image
RUN yarn install --frozen-lockfile    # run a command while BUILDING
COPY . .
ENV NODE_ENV=production          # a default environment variable
EXPOSE 5001                      # documentation: the app listens on 5001
CMD ["node", "dist/server.js"]   # the command run when a container STARTS
§§§

Main instructions: **§FROM§** (base), **§WORKDIR§**, **§COPY§** / **§ADD§** (prefer COPY), **§RUN§** (build-time command), **§ENV§** (variable), **§ARG§** (build-time variable), **§EXPOSE§** (docs only: it does not publish the port), **§USER§**, **§CMD§** and **§ENTRYPOINT§** (start command), **§HEALTHCHECK§**.

Build and run:
§§§bash
docker build -t my-api:1.0 .
docker run --rm -p 5001:5001 my-api:1.0
§§§

§RUN§ happens at **build** time; §CMD§ at **run** time: a common confusion.`, 5, ["dockerfile-best-practices"]),
          lesson(G2, "docker-layers-and-cache", "Layers and the build cache", "Order instructions so builds are fast.", ["Docker", "Dockerfile", "Performance"],
`Every instruction creates a **layer**. Docker **caches** layers: if an instruction and everything before it are unchanged, it reuses the cached layer. As soon as one layer changes, **all later layers rebuild**.

So put things that **change rarely first**, and things that change often **last**:

§§§dockerfile
# Slow: any code change invalidates the dependency install
COPY . .
RUN yarn install

# Fast: dependencies only reinstall when the lockfile changes
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
§§§

More tips:
- Combine related shell commands in one §RUN§ (§apt-get update && apt-get install -y …§) and **clean up in the same layer** (deleted files in a later layer still take space in earlier ones).
- Use **BuildKit cache mounts** (§RUN --mount=type=cache,target=/root/.npm npm ci§) to keep package caches between builds.
- See what is big with §docker history IMAGE§.
- In CI, use a **registry or GitHub Actions cache** so builds do not start cold.`, 4),
          lesson(G2, "docker-dockerignore", "The .dockerignore file", "Keep junk and secrets out of the build.", ["Docker", "Dockerfile", "Security"],
`When you run §docker build .§ the whole folder (the **build context**) is sent to Docker. A §.dockerignore§ file (like §.gitignore§) excludes things from it.

§§§text
node_modules
dist
.next
.git
.env
.env.*
!.env.example
*.log
Dockerfile
docker-compose*.yml
coverage
§§§

Why it matters:
- **Speed**: sending a huge §node_modules§ or §.git§ folder slows every build.
- **Correctness**: you want the container to install **its own** dependencies for its own platform, not copy your Mac's compiled ones.
- **Security**: keeps **§.env§ files and keys** from ending up inside an image layer, where anyone who can pull the image could read them.
- **Cache**: unrelated file changes (a README edit) no longer invalidate the §COPY . .§ layer.

Always create one before the first build.`, 3),
          lesson(G2, "docker-node-image", "A Dockerfile for a Node.js app", "Dependencies, build, run: step by step.", ["Docker", "Dockerfile", "Node.js"],
`A simple, solid Dockerfile for an Express API written in TypeScript:

§§§dockerfile
FROM node:22-alpine
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile        # exact versions from the lockfile

COPY . .
RUN yarn build                            # tsc → dist/

ENV NODE_ENV=production
EXPOSE 5001
CMD ["node", "dist/server.js"]
§§§

Notes:
- Use **§yarn install --frozen-lockfile§** or **§npm ci§**: reproducible, fails if the lockfile is out of date.
- Use the **exec form** of CMD (§["node", "x.js"]§, a JSON array), **not** §CMD node x.js§. The exec form runs node directly as **PID 1**, so it receives **SIGTERM** and can shut down gracefully; the shell form wraps it in a shell that swallows signals.
- Pin the Node version in the tag (§22-alpine§, even better §22.13-alpine§) to match what you develop with.
- This image still contains dev dependencies and source: the next lessons (multi-stage builds) shrink it.`, 5),
          lesson(G2, "docker-multistage-builds", "Multi-stage builds", "Build with everything, ship only what runs.", ["Docker", "Dockerfile", "Security"],
`A build needs compilers and dev dependencies; running needs only the compiled output and production dependencies. A **multi-stage** Dockerfile uses several §FROM§ stages and copies only the result into the last one.

§§§dockerfile
# ---- stage 1: build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

# ---- stage 2: production dependencies only ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

# ---- stage 3: the final, small image ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps  /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
CMD ["node", "dist/server.js"]
§§§

Results: a **smaller image** (often 3-5× smaller), a **smaller attack surface** (no compilers, no source, no dev tools), and faster pulls and deploys. Build a single stage with §docker build --target build .§ when debugging.`, 5, ["dockerfile-best-practices"]),
          lesson(G2, "docker-base-images", "Choosing a base image", "slim, alpine, distroless: size versus convenience.", ["Docker", "Dockerfile", "Security"],
`The §FROM§ line decides size, security and compatibility.

- **§node:22§** (Debian): complete, about 1 GB. Easiest, most compatible.
- **§node:22-slim§**: Debian with fewer packages (~200 MB). A good default.
- **§node:22-alpine§**: tiny (~150 MB, small attack surface) but uses **musl** instead of glibc, which can break some native modules (§bcrypt§, §sharp§, Prisma engines need the right binaries/OpenSSL). Fine for most apps; test it.
- **Distroless** (§gcr.io/distroless/nodejs22§): only your app and the runtime, **no shell, no package manager**: very small and secure, harder to debug.
- **§scratch§**: empty; for static binaries (Go, Rust).

Guidelines: start with **slim or alpine**, **pin an exact version** (never §latest§), rebuild regularly to receive security patches, **scan** images (Docker Scout, Trivy), and use the **same Node major version** as development and CI. Prefer official images over random ones.`, 4),
          lesson(G2, "docker-tags-and-versions", "Tags, versions and digests", "Know exactly which image you are running.", ["Docker", "Tooling"],
`A **tag** is a movable label on an image (§my-api:1.4.2§). The same tag can later point to a different image, which is why §latest§ is dangerous: it is just a default name, not "the newest".

Good tagging:
- **Immutable, unique tags** for deployments: the **git commit SHA** (§my-api:7f3a9c1§) or a **semantic version** (§1.4.2§). You always know what code is running and can **roll back** by redeploying an older tag.
- Optional **moving tags** for convenience (§1.4§, §stable§), never used in production deployments.
- Pin **base images** (§node:22.13-alpine§), or even by **digest** (§node@sha256:…§) for fully reproducible builds.

§§§bash
docker build -t my-api:$(git rev-parse --short HEAD) .
docker tag my-api:7f3a9c1 my-api:1.4.2
§§§

A **digest** (§sha256:…§) is the content hash and **cannot change**: use it when you must be certain. Clean up old tags with registry **lifecycle policies** so storage does not grow forever.`, 3),
          lesson(G2, "docker-cmd-vs-entrypoint", "CMD, ENTRYPOINT and signals", "How the container's main process starts and stops.", ["Docker", "Dockerfile"],
`- **§ENTRYPOINT§**: the **fixed executable** of the container. **§CMD§**: the **default arguments** (or default command), easily overridden at §docker run§.

§§§dockerfile
ENTRYPOINT ["node", "dist/server.js"]
CMD ["--port", "5001"]            # docker run my-api --port 8000  replaces CMD only
§§§

With only §CMD§, anything after the image name replaces it entirely (§docker run my-api sh§ opens a shell). A worker image can reuse the API image with a different command: §docker run my-api node dist/worker.js§.

**Always use the exec (JSON array) form.** The main process becomes **PID 1** and receives **SIGTERM** when Docker stops the container (with a 10-second grace period before SIGKILL). A Node app should handle SIGTERM (close the server, finish requests, disconnect, exit).

Two PID 1 gotchas: it does not get default signal handling (you must handle SIGTERM yourself) and it must **reap zombie processes**. Use **§docker run --init§** (adds a tiny init, **tini**) or add §tini§ as the entrypoint if your app spawns children.`, 4),
          lesson(G2, "docker-nonroot-and-healthchecks", "Running as non-root, and health checks", "Two small lines that improve safety and operations.", ["Docker", "Dockerfile", "Security"],
`**Do not run as root.** By default the container's process is **root**; if an attacker escapes your app, root inside the container is far more dangerous. Most official Node images include a **§node§** user:

§§§dockerfile
COPY --chown=node:node --from=build /app/dist ./dist
USER node
§§§

Make sure files the app must write (a cache folder) are writable by that user, and use ports **above 1024** (no root needed).

**Health checks** tell Docker whether the app is actually working, not just running:

§§§dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \\
  CMD node -e "fetch('http://localhost:5001/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
§§§

Status shows as **healthy / unhealthy** in §docker ps§; Compose can wait for it (§depends_on: condition: service_healthy§); orchestrators use similar probes (ECS health checks, Kubernetes liveness/readiness) to restart sick containers and withhold traffic from starting ones. Alpine images have no §curl§: use Node itself, or install §curl§ deliberately.`, 5),

          // ------------------------------------------------------------------ 3. Running containers
          lesson(G3, "docker-ports-and-networks", "Ports and networking", "Reaching containers, and containers reaching each other.", ["Docker", "Networking"],
`**Publishing ports**: a container's ports are private until you map them: §-p 8080:80§ means host 8080 → container 80. §-p 127.0.0.1:5432:5432§ publishes **only to your own machine** (safer for a database).

**Container to container**: containers on the same **user-defined network** reach each other **by name**, using the **container port**:

§§§bash
docker network create appnet
docker run -d --name db --network appnet -e POSTGRES_PASSWORD=dev postgres:16
docker run -d --name api --network appnet -e DATABASE_URL=postgres://postgres:dev@db:5432/app my-api
§§§

The API connects to **§db:5432§**: the **service name**, not §localhost§. **Inside a container, §localhost§ means the container itself.** To reach something on your **host machine** use §host.docker.internal§ (Docker Desktop; on Linux add §--add-host=host.docker.internal:host-gateway§).

Network drivers: **bridge** (default), **host** (shares the host's network: Linux), **none**. Compose creates a network for you automatically.`, 5, ["docker-volumes-networks"]),
          lesson(G3, "docker-volumes-and-mounts", "Volumes and bind mounts", "Keeping data after a container is gone.", ["Docker", "Storage"],
`A container's own filesystem disappears with it. For data that must stay (a database), mount storage in:

- **Named volume**: storage managed by Docker, independent of containers. **Use it for databases and persistent data.**
- **Bind mount**: a folder from your host mapped into the container. **Use it in development** to share source code (edits appear instantly).
- **tmpfs**: memory-only, for scratch or sensitive temporary data.

§§§bash
docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:16      # named volume
docker run --rm -v "$PWD":/app -w /app node:22-alpine node script.js         # bind mount (dev)
§§§

Remove a container and its volume survives; §docker volume ls§ lists them and §docker volume rm§ deletes them (**data loss**, so double check). Back up volumes (for example run a throwaway container that tars the volume, or use §pg_dump§ for databases).

Remember: **do not store state inside containers**; keep it in volumes, databases or object storage so containers stay replaceable.`, 4, ["docker-volumes-networks"]),
          lesson(G3, "docker-env-in-containers", "Passing environment variables into containers", "-e, --env-file and image defaults.", ["Docker", "Config"],
`Configuration reaches a container as **environment variables**.

§§§bash
docker run -e NODE_ENV=production -e PORT=5001 my-api               # one by one
docker run --env-file .env.production my-api                         # from a file (KEY=value lines)
docker run -e DATABASE_URL my-api                                    # forward the value from your shell
§§§

Where values can come from, **lowest to highest priority**: the image's §ENV§ defaults, the Compose/orchestrator settings, then values given at run time (§-e§ / §--env-file§).

Rules:
- Put **non-secret defaults** in the image (§ENV NODE_ENV=production§), everything environment-specific at **run time**. **One image, many environments.**
- **Do not bake secrets into the image** with §ENV§ or §ARG§: they are readable in the image history (§docker history§) and §docker inspect§.
- An env file is **plain text**: keep it out of git and out of the build context (§.dockerignore§).
- Variables are **strings**; your app must convert and **validate** them (next stage).
- See what a container received with §docker exec NAME env§ or §docker inspect§.`, 4, ["twelve-factor-config"]),
          lesson(G3, "docker-logs-and-debugging", "Logs, exec and inspecting containers", "Finding out what is going on.", ["Docker", "Debugging"],
`§§§bash
docker logs -f --tail 100 api        # follow the last 100 lines
docker exec -it api sh               # a shell inside the running container
docker exec api env                  # its environment
docker inspect api                   # IPs, mounts, health, env, restart count
docker stats                         # CPU / memory live
docker top api                       # processes inside
docker cp api:/app/log.txt .         # copy a file out
docker run --rm -it my-api sh        # start a throwaway shell from the image (does the image contain what you think?)
§§§

**Logging**: write logs to **stdout and stderr** (not to files inside the container). Docker collects them; in production the platform ships them to **CloudWatch** or another log system. Configure log **rotation** (§--log-opt max-size=10m --log-opt max-file=3§) or the disk will fill.

If a container **exits immediately**, run §docker logs NAME§ and §docker ps -a§ (look at the exit code), then start it with a shell instead of the default command to explore. For minimal images with no shell, use §docker debug§ (Docker Desktop) or an ephemeral debug container.`, 4),
          lesson(G3, "docker-resource-limits-and-restart", "Resource limits and restart policies", "Keep one container from hurting the rest.", ["Docker", "Operations"],
`**Limits** (cgroups):

§§§bash
docker run --memory=512m --cpus=1.5 my-api
§§§

- A container that exceeds its **memory limit** is killed by the kernel (**OOM kill**, exit code **137**). Node respects the limit only if told: set §--max-old-space-size§ (or §NODE_OPTIONS=--max-old-space-size=384§) below the container limit, otherwise V8 may try to grow past it.
- CPU limits throttle rather than kill.

**Restart policies** decide what happens after exit:
- §no§ (default), §on-failure[:N]§, §always§, §unless-stopped§ (survives Docker restarts unless you stopped it).

§§§bash
docker run -d --restart unless-stopped my-api
§§§

Restart policies cover **crashes**; they are not a replacement for health checks or an orchestrator. In production, set limits and requests on every container so one runaway process cannot starve its neighbours, and alert on **restart counts**.`, 4),
          lesson(G3, "docker-cleanup", "Cleaning up disk space", "Docker quietly accumulates data.", ["Docker", "Tooling"],
`Old images, stopped containers, unused networks and build cache pile up:

§§§bash
docker system df                      # what is using space
docker container prune                # remove stopped containers
docker image prune                    # remove dangling (untagged) images
docker image prune -a                 # remove all unused images
docker volume prune                   # remove unused volumes  ⚠ deletes data
docker builder prune                  # remove build cache
docker system prune                   # containers + networks + dangling images (+ -a, --volumes for more)
§§§

Warnings: **volume prune deletes data** of volumes that no container uses right now (a stopped database container's volume counts as unused only if the container was removed). Never run prune commands on a shared server without checking what they will remove (they ask for confirmation: read it).

Use §--rm§ for throwaway containers so they delete themselves, and set up an **automated cleanup** on build servers.`, 3),

          // ------------------------------------------------------------------ 4. Docker Compose
          lesson(G4, "docker-compose-intro", "What is Docker Compose?", "Describe a multi-container app in one file.", ["Docker", "Compose"],
`Real apps are several containers: API, web, database, cache. Starting each with a long §docker run§ line is tedious and error-prone. **Docker Compose** describes them in one file, **§compose.yaml§** (or §docker-compose.yml§), and starts everything with one command.

§§§yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: dev
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "127.0.0.1:5432:5432"

  api:
    build: ./apps/api
    environment:
      DATABASE_URL: postgres://postgres:dev@db:5432/postgres
    ports:
      - "5001:5001"
    depends_on:
      - db

volumes:
  pgdata:
§§§

§§§bash
docker compose up -d        # create networks, volumes, and start all services
docker compose ps
docker compose logs -f api
docker compose down         # stop and remove containers and the network (add -v to delete volumes too)
§§§

Compose creates a **network** so services reach each other by **service name** (§db§, §api§).`, 5, ["docker-compose"]),
          lesson(G4, "docker-compose-fullstack", "A full-stack Compose file", "API, web, Postgres and Redis together.", ["Docker", "Compose"],
`§§§yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: prephub
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}          # read from your shell or a .env file next to this file
      POSTGRES_DB: prephub
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U prephub"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "allkeys-lru"]

  api:
    build: { context: ./apps/api }
    env_file: ./apps/api/.env
    environment:
      DATABASE_URL: postgres://prephub:\${POSTGRES_PASSWORD}@postgres:5432/prephub
      REDIS_URL: redis://redis:6379
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_started }
    ports: ["5001:5001"]

  web:
    build: { context: ./apps/web }
    environment:
      API_URL: http://api:5001
    depends_on: [api]
    ports: ["3000:3000"]

volumes:
  pgdata:
§§§

Note the **service names** used as host names (§postgres§, §redis§, §api§), and §\${VAR}§ substitution from the shell or a §.env§ file next to the Compose file.`, 5),
          lesson(G4, "docker-compose-depends-on", "Start order, readiness and health checks", "depends_on is not \"wait until ready\".", ["Docker", "Compose", "Reliability"],
`§depends_on: [db]§ only controls **start order**: it starts §db§ first but **does not wait** for Postgres to be ready to accept connections. An API that connects immediately may crash on start.

Better options:

1. **Health check + condition**:
§§§yaml
db:
  healthcheck: { test: ["CMD-SHELL", "pg_isready -U prephub"], interval: 5s, retries: 10 }
api:
  depends_on:
    db: { condition: service_healthy }
§§§
2. **Make the app retry** its connection with backoff at start-up. This is the **most robust**: in production there is no Compose, and the database can restart at any time, so apps should tolerate it anyway.
3. **Restart policy**: §restart: on-failure§ so a failed first attempt simply retries.

For one-off tasks such as **migrations**, run them as a separate service or command: §docker compose run --rm api yarn db:deploy§, or a service with §depends_on§ and §restart: "no"§.

Rule: never assume dependencies are ready; **connect with retries**.`, 4),
          lesson(G4, "docker-compose-dev-workflow", "Using Compose for development", "Bind mounts, hot reload and overrides.", ["Docker", "Compose"],
`In development you want **code changes to appear immediately** without rebuilding.

§§§yaml
# compose.override.yaml (merged automatically with compose.yaml by "docker compose up")
services:
  api:
    command: yarn dev                     # nodemon / tsx watch
    volumes:
      - ./apps/api:/app                   # bind mount: your edits appear inside the container
      - /app/node_modules                 # keep the container's own node_modules, not your host's
    environment:
      NODE_ENV: development
    ports:
      - "9229:9229"                       # debugger
§§§

Tips:
- Files in **bind mounts** can be slow on Mac/Windows; a common compromise is to run **only the infrastructure in Docker** (Postgres, Redis) and run the Node apps **directly on your machine** (fast, simple debugging).
- Use **§docker compose watch§** (sync/rebuild rules) for automatic updates.
- Seed data with a one-off command; keep **dev data in a named volume** and reset it with §docker compose down -v§.
- Compose **profiles** (§profiles: ["tools"]§) include optional services (pgAdmin, mail catcher) only when asked: §docker compose --profile tools up§.`, 4),
          lesson(G4, "docker-compose-vs-production", "Compose in development vs production", "What changes when it is real.", ["Docker", "Compose", "Operations"],
`Compose is wonderful for **local development, tests and CI**, and workable for a **single small server**. For production at scale you usually move to an **orchestrator** (ECS, Kubernetes) because you need: running across **several machines**, **rolling updates**, **auto scaling**, **self-healing**, load balancing and secrets management.

Differences to plan for:
- **Images, not builds**: production pulls a **tagged image** from a registry (§image: …:7f3a9c1§), it does not build on the server.
- **No bind mounts**, no dev tools, **no ports** exposed except through a load balancer.
- **Real secrets** from a secrets manager, not an env file in the repo.
- **Managed databases** (RDS) instead of a Postgres container with a volume.
- **Resource limits, health checks, logging drivers** configured.
- **Replicas** and update strategy.

Keep a base §compose.yaml§ plus **override files** (§compose.prod.yaml§) so the shared parts are not duplicated: §docker compose -f compose.yaml -f compose.prod.yaml up -d§.`, 4),

          // ------------------------------------------------------------------ 5. Environment configuration
          lesson(G5, "cfg-config-vs-code", "Configuration versus code", "Separate what changes between environments from what does not.", ["Config", "Basics"],
`**Configuration** is everything that **differs between deployments** while the code stays the same:
- resource locations: database URL, Redis URL, queue URL, other services' addresses,
- credentials and keys,
- per-environment values: log level, allowed origins (CORS), site URL, feature switches, limits.

**Code** is what is the same everywhere. The **twelve-factor app** rule: **strict separation of config from code**, so one **build** can be **promoted** from development to staging to production by changing only its environment. A quick test: could you open-source the repository **right now** without leaking a credential? If yes, config is properly separated.

Anti-patterns:
- §if (host === "prod-server")§ branches in code.
- **Separate code branches per environment.**
- **Config files with secrets committed** to git.
- **Rebuilding the image** just to change a setting.

Store config in the **environment**, validate it at start-up, and document every variable in a §.env.example§.`, 4, ["twelve-factor-config"]),
          lesson(G5, "cfg-env-vars-basics", "Environment variables", "The universal, language-independent configuration channel.", ["Config", "Node.js"],
`An **environment variable** is a named string the operating system gives to a process when it starts.

§§§bash
export PORT=5001
PORT=5001 node server.js        # for this one command only
§§§

§§§js
const port = Number(process.env.PORT ?? 5001);        // always strings (or undefined): convert them
const isProd = process.env.NODE_ENV === "production";
§§§

Why env vars won: every language and platform supports them, they are easy to change **per deployment**, they never get committed by accident (unlike config files), and containers and cloud services all accept them.

Gotchas:
- Values are **strings**: §process.env.DEBUG = "false"§ is a **truthy** string. Parse booleans and numbers explicitly.
- A missing variable is §undefined§, which turns into the text "undefined" in string building: validate instead.
- Child processes **inherit** them; they can leak through error reports, crash dumps and §ps§ output.
- They are **flat** (no nesting); name by prefix (§DB_HOST§, §DB_PORT§) or use one URL (§DATABASE_URL§).
- Avoid printing all of §process.env§.`, 4),
          lesson(G5, "cfg-dotenv-files", "Using .env files", "Convenient locally, not a production mechanism.", ["Config", "Node.js"],
`A **§.env§ file** holds KEY=value lines that a tool loads into the environment, handy for local development.

§§§text
# .env   (never commit this)
PORT=5001
DATABASE_URL=postgres://prephub:secret@localhost:5432/prephub
LOG_LEVEL=debug
§§§

Loading it: Node 20.6+ has **§node --env-file=.env server.js§**; many projects use the **§dotenv§** package; Next.js loads §.env*§ files automatically; Docker Compose reads a §.env§ for substitution and §env_file:§ for containers.

Rules:
- **Add §.env§ to §.gitignore§**; commit **§.env.example§** with every variable name and a safe fake value, so a new teammate knows what to set.
- Real environment variables **take precedence** over file values in most tools; know your tool's order.
- Different files per environment (§.env.development§, §.env.test§) are fine locally. In production, set variables through the **platform** (ECS task definition, secrets manager), not by copying a file.
- Never copy a production §.env§ to a laptop.`, 4),
          lesson(G5, "cfg-validate-at-startup", "Validating configuration at start-up", "Fail fast with a clear message.", ["Config", "Zod", "Node.js"],
`Reading §process.env§ all over the codebase leads to typos, missing values discovered in the middle of a request, and strings used as numbers. Instead, **parse and validate once** and export a typed object.

§§§ts
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, "must be at least 32 characters"),
  CORS_ORIGINS: z.string().transform((s) => s.split(",").map((o) => o.trim())),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:", parsed.error.flatten().fieldErrors);   // names only, never values
  process.exit(1);                                                               // refuse to start
}
export const env = parsed.data;                                                  // typed and trusted
§§§

Benefits: **fail fast** at boot (the deployment fails visibly instead of the app half-working), **types** and defaults in one place, and living **documentation**. Production-only rules (for example "JWT_SECRET must not be the example value") belong here too. Never print secret values in the error.`, 5, ["validate-env", "environment-configuration"]),
          lesson(G5, "cfg-per-environment", "Dev, test, staging and production", "Same code, different settings and safeguards.", ["Config", "Operations"],
`Typical environments:

- **Development**: your machine. Local database, debug logging, relaxed CORS (localhost), emails **logged not sent**, seed data.
- **Test / CI**: automated tests. A throwaway database per run, fixed clocks, all external services **mocked or faked**.
- **Staging**: a **production lookalike** (same images, same infrastructure shape, smaller size) with fake or anonymised data, used to rehearse releases.
- **Production**: real users and data. Strict CORS, secure cookies, real email, rate limits, minimal logging of sensitive data, monitoring and alerts.

Principles:
- **Same image, different env vars.** Never build a separate artifact per environment.
- Keep the **differences small** and explicit: the fewer there are, the better staging predicts production.
- Each environment has its **own** database, keys, queues and buckets. Never point staging at production data.
- **Safeguards by environment**: refuse to start in production with example secrets; disable destructive dev tools (seed scripts, §FLUSHALL§).
- Do **not** branch on the environment name in business logic; branch on **specific settings** (§EMAIL_PROVIDER=ses|log§).`, 4, ["env-per-environment"]),
          lesson(G5, "cfg-build-time-vs-runtime", "Build-time versus run-time configuration", "Which values are baked in, and which are read later?", ["Config", "Docker", "Next.js"],
`**Run-time** config is read when the process **starts** (§process.env.DATABASE_URL§ in a server). Change it by restarting the container with new variables. This is what you want.

**Build-time** config is **baked into the output** when you build (Docker §ARG§, frontend bundles). Changing it needs a **rebuild**. This breaks "one image, many environments".

Traps:
- **Browser bundles** (Vite §import.meta.env§, Next.js **§NEXT_PUBLIC_*§**) are replaced with literal values **at build time**, and are **visible to every visitor**. Never put secrets there. If one image must serve many environments, fetch a small **runtime config** from the server (an endpoint or a script injected at start), or use server components and server-side env vars.
- **Docker §ARG§** values appear in the image history; §ENV§ in the image persists at runtime. Do not use either for secrets.
- **Next.js server code** reads §process.env§ at run time (for dynamic routes), but values referenced in statically generated pages are used at **build** time.

Decide per variable: *is it read by the server at start-up, or baked into a bundle?* Prefer the first.`, 5),
          lesson(G5, "cfg-feature-flags", "Feature flags and runtime settings", "Change behaviour without redeploying.", ["Config", "Design"],
`Some settings should change **while the app runs**, without a restart or a deployment: turn a feature on for 10% of users, show a maintenance banner, change a limit.

Options (simple to powerful):
- **Environment variable flags** (§FEATURE_SEARCH=true§): simple, but need a restart.
- **A settings table in the database** read at run time (cached for a short time): editable by admins in a console. (PrepHub's site settings work this way: a typed registry in code, values in the database.)
- **Feature-flag services** (LaunchDarkly, Unleash, AWS AppConfig): targeting by user, gradual roll-outs, kill switches, audit logs.

Good practice:
- Give flags **clear names and owners**, and **remove them** when the feature is fully released (stale flags rot).
- Define a **default** so the app works if the flag source is unavailable.
- **Validate** values (a typed registry), and never store secrets in settings that are shown in an admin screen.
- Log changes: who changed what and when.`, 4),

          // ------------------------------------------------------------------ 6. Secrets
          lesson(G6, "cfg-secrets-vs-config", "Secrets versus ordinary configuration", "What needs extra protection.", ["Config", "Security"],
`Not all configuration is equally sensitive.

- **Plain config**: log level, feature flags, a public site URL, port numbers. Fine in environment variables and files.
- **Secrets**: anything that grants access or proves identity: database passwords, API keys, JWT signing keys, OAuth client secrets, encryption keys, webhook signing secrets, private certificates.

Rules for secrets:
- **Never commit them** to git (history keeps them forever, even after deletion).
- **Never bake them into images** (§ENV§, §ARG§, §COPY .env§).
- **Never log them**, return them in errors, or put them in URLs.
- Give each environment **different** secrets, and each service only the ones it needs (**least privilege**).
- **Rotate** them regularly and immediately after exposure; design for rotation (support two valid keys during the switch).
- Store them in a **secrets manager** and inject at run time.

If a secret has been committed or leaked: **revoke it first**, then clean up history. Assume it is compromised.`, 4, ["secrets-management"]),
          lesson(G6, "cfg-secrets-in-containers", "Delivering secrets to containers", "Environment, files and secrets managers.", ["Config", "Docker", "Security"],
`How does a secret get into a running container without living in the image?

- **Environment variables** from the platform: simple and widespread (ECS can fill them from **Secrets Manager** or **SSM Parameter Store**; Kubernetes from a **Secret**). Downsides: visible to anything that can read the process environment or §docker inspect§.
- **Files** mounted at run time: **Docker secrets** (Swarm/Compose: appear under §/run/secrets/NAME§), Kubernetes secret volumes. The app reads the file. Slightly safer (not in the environment, not inherited by child processes).
- **Fetch at start-up** from a secrets manager using the container's **IAM role**: the app calls AWS Secrets Manager itself; no secret ever sits in configuration.

For **build-time** secrets (a private npm token) use **BuildKit secret mounts**, which are **not stored in any layer**:

§§§dockerfile
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc yarn install --frozen-lockfile
§§§
§§§bash
docker build --secret id=npmrc,src=$HOME/.npmrc .
§§§

Never use §ARG§ for that: it ends up in the image history.`, 5),
          lesson(G6, "cfg-secret-hygiene", "Keeping secrets out of git and logs", "Habits and tools that prevent leaks.", ["Config", "Security"],
`Most leaks are accidents. Build safeguards:

- **§.gitignore§** the real env files; commit only §.env.example§ with fake values.
- **Pre-commit and CI scanners**: **gitleaks**, **trufflehog** or GitHub **secret scanning / push protection** block commits containing keys.
- **Scan images** for embedded secrets and vulnerabilities (Trivy, Docker Scout).
- **Redact in logs**: configure the logger to remove authorization headers, cookies, passwords and tokens (pino §redact§). Never log whole request bodies or §process.env§.
- **Redact in errors and error trackers**, and in validation messages (show the variable **name**, never its value).
- **Short-lived credentials** beat long-lived keys: IAM roles, OIDC from CI, database tokens.
- **Least privilege** everywhere, and separate keys per environment and per service.
- **Rotate** on a schedule and after staff changes; keep an **inventory** of where each secret is used.

When (not if) something leaks: **revoke and rotate**, check access logs for misuse, then remove it from history.`, 4),

          // ------------------------------------------------------------------ 7. Production
          lesson(G7, "docker-image-security", "Securing container images", "Smaller, updated, unprivileged.", ["Docker", "Security"],
`A short checklist for safer images:

- **Minimal base image** (slim, alpine, distroless) and **multi-stage builds**: fewer packages mean fewer vulnerabilities.
- **Pin versions** and **rebuild regularly** to pick up patched base images.
- **Scan** every build (Trivy, Docker Scout, ECR scanning) and **fail the pipeline** on critical findings.
- **Run as non-root** (§USER node§); drop capabilities; use a **read-only root filesystem** (§--read-only§ with a tmpfs for temp files) where possible.
- **No secrets in images**, no SSH keys, no §.env§; use §.dockerignore§.
- **Install only production dependencies**, and only what you need (no curl, git or compilers in the final image).
- **Trust sources**: official images, signed images (**cosign**), a private registry with access control.
- **Do not run the Docker socket inside containers** (§/var/run/docker.sock§ mount grants root on the host).
- Do not use **§--privileged§** or **host network** without a strong reason.
- Keep the **host and runtime patched**.

Security is layers: image hygiene, runtime restrictions, network rules and least-privilege IAM together.`, 5),
          lesson(G7, "docker-production-checklist", "A production-readiness checklist for containers", "What to verify before shipping.", ["Docker", "Operations"],
`**Image**
- Multi-stage, small, pinned base, non-root user, only production dependencies.
- Tagged with the **commit SHA**; never deploy §latest§.

**Behaviour**
- Reads **all config from environment**; validates it at start-up; **no secrets in the image**.
- Logs to **stdout** in structured form.
- Handles **SIGTERM** (graceful shutdown), uses the **exec form** of CMD (or an init).
- Exposes **health endpoints** (liveness and readiness) and a Docker/orchestrator health check.
- Connects to dependencies with **timeouts and retries**.

**Runtime**
- **Memory and CPU limits** set; Node heap limit below the container limit.
- Restart policy or orchestrator self-healing; **at least two replicas** across zones for important services.
- Persistent data in **volumes or managed services**, not in the container.

**Delivery**
- CI builds, scans and pushes the image; deployments are **rolling** with automatic **rollback**.
- **Staging** runs the same image first. Alerts on restarts, health failures and errors.`, 4, ["dockerfile-best-practices"]),
          lesson(G7, "docker-registry-ecr-ci", "Registries and CI/CD for images", "Build once, scan, push, deploy by tag.", ["Docker", "CI/CD", "AWS"],
`A typical image pipeline (GitHub Actions to Amazon ECR to ECS):

1. **Trigger** on push or tag.
2. **Test**: lint, type-check, unit and integration tests.
3. **Build** the image with **BuildKit** and layer caching (§docker/build-push-action§ with a cache backend).
4. **Scan** it (Trivy); fail on critical vulnerabilities.
5. **Tag** with the **commit SHA** and **push** to the registry (ECR). Authenticate with **OIDC** (assume an AWS role: no stored keys).
6. **Deploy**: update the service/task definition to the new tag; wait for **health checks**; roll back automatically on failure.
7. **Promote** the **same image** from staging to production (do not rebuild).

Registry hygiene: **lifecycle policies** (keep the last N images, delete untagged), **immutable tags** (ECR can forbid overwriting), image **signing**, and **pull-through caches** to avoid Docker Hub rate limits.

Build **multi-architecture** images (§linux/amd64§ and §linux/arm64§) if you run on Graviton or Apple silicon: §docker buildx build --platform linux/amd64,linux/arm64§.`, 4),
          lesson(G7, "docker-orchestration-overview", "Orchestration: why Compose is not enough", "Running containers across many machines.", ["Docker", "Architecture"],
`An **orchestrator** runs and manages containers across a **cluster** of machines. It handles: **scheduling** (where each container runs), **scaling**, **self-healing** (replace failed containers), **rolling updates and rollbacks**, **service discovery and load balancing**, **secrets and config**, and **health checking**.

Main options:
- **Amazon ECS** (with **Fargate** for serverless nodes): AWS-native, simpler, tightly integrated with ALB, IAM, CloudWatch. A great default on AWS.
- **Kubernetes** (EKS, GKE, AKS): the industry standard; very flexible, large ecosystem, steeper learning curve and operating cost.
- **Docker Swarm**: simple but little used now.
- **Platform services**: AWS App Runner, Google Cloud Run, Azure Container Apps, Fly.io, Render: "give us an image, we run it".

Choose the **simplest** that meets your needs. A small team with a few services rarely needs Kubernetes; managed container platforms remove most operations work.`, 4),
          lesson(G7, "docker-kubernetes-basics", "Kubernetes in five minutes", "The vocabulary you will hear.", ["Docker", "Kubernetes"],
`- **Pod**: the smallest unit: one or more containers sharing network and storage.
- **Deployment**: declares "keep N replicas of this pod template running" and manages **rolling updates**.
- **Service**: a stable address and load balancer in front of a set of pods.
- **Ingress**: HTTP routing from outside the cluster to services (hosts, paths, TLS).
- **ConfigMap**: non-secret configuration (as environment variables or files). **Secret**: sensitive values (base64-encoded, **not encrypted by default**: enable encryption at rest and use an external secrets manager).
- **Namespace**: a virtual cluster for separating teams or environments.
- **Probes**: **liveness** (restart if it fails), **readiness** (receive traffic only when ready), **startup**.
- **HPA**: the horizontal pod autoscaler.
- **kubectl**: the command line (§kubectl get pods§, §kubectl logs§, §kubectl apply -f§).

§§§yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 3
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: myrepo/api:7f3a9c1
          envFrom: [{ configMapRef: { name: api-config } }, { secretRef: { name: api-secrets } }]
          readinessProbe: { httpGet: { path: /health/ready, port: 5001 } }
§§§

The concepts (declarative desired state, probes, config/secret injection) mirror ECS; only the names change.`, 5),

          // ------------------------------------------------------------------ 8. Troubleshooting
          lesson(G8, "docker-troubleshooting-errors", "Common Docker errors and fixes", "Symptoms, causes and cures.", ["Docker", "Debugging"],
`- **"port is already allocated" / "address already in use"**: something else uses that host port. Change the left number in §-p§, or stop the other process (§lsof -i :5001§). (On macOS, port 5000 is taken by AirPlay.)
- **App cannot reach the database at §localhost§ from a container**: §localhost§ is the container itself. Use the **service name** (Compose) or §host.docker.internal§.
- **Works on my machine, fails in the container**: compare Node versions, missing OS libraries (alpine/musl issues), a missing §.env§ (it is not in the image), or file paths and case sensitivity (Linux is case-sensitive).
- **"Cannot find module"** after build: the file was excluded by §.dockerignore§, or dependencies were not installed for production (a dev-only package is needed at run time).
- **Container exits immediately**: read §docker logs§; the main process crashed or finished. Exit code **0** = finished normally, **1** = app error, **137** = killed (**out of memory** or §docker kill§), **143** = stopped with SIGTERM.
- **Ctrl+C does nothing / slow stop (10 s)**: the app ignores SIGTERM or CMD uses the shell form. Use the exec form and handle signals.
- **"permission denied"** on a mounted folder or file: the container's user does not own it; check §USER§ and §--chown§.
- **Stale build**: the cache reused an old layer; build with §--no-cache§ or fix the instruction order.
- **Disk full**: run §docker system df§ and prune.
- **Changes not visible**: you edited the source but the image was not rebuilt (§docker compose up --build§), or there is no bind mount.`, 5),
          lesson(G8, "docker-debugging-workflow", "A debugging workflow for containers", "A calm, repeatable sequence.", ["Docker", "Debugging"],
`When something does not work, go step by step:

1. **Is it running?** §docker ps -a§. If it exited, note the **exit code**.
2. **What did it say?** §docker logs --tail 200 NAME§ (or §docker compose logs§).
3. **What configuration did it get?** §docker exec NAME env§, §docker inspect NAME§ (ports, mounts, networks, health).
4. **Can I get inside?** §docker exec -it NAME sh§: check files, permissions, and test connections (§wget -qO- http://api:5001/health§, §nc -zv db 5432§).
5. **Is the network right?** Are both containers on the **same network**? Use the **service name** and **container port**. §docker network inspect§.
6. **Reproduce simply**: §docker run --rm -it IMAGE sh§ to see the image's real contents; run the start command by hand.
7. **Resources**: §docker stats§ for memory/CPU; look for an OOM kill (§docker inspect§ → §OOMKilled§).
8. **Rebuild cleanly**: §docker compose build --no-cache§ if you suspect cache.

Change **one thing at a time**, and write down what you learn; most container problems are configuration, networking or permissions, not Docker itself.`, 4),

          // ------------------------------------------------------------------ 9. In PrepHub
          lesson(G9, "prephub-local-env-and-config", "PrepHub: how configuration works today", "Env files, validation and the local database.", ["Config", "Node.js"],
`**Local setup (before the Docker phase):** PrepHub runs **without Docker** for its own apps. The API and web app are started with §yarn api:dev§ and §yarn web:dev§. The only container involved is the **shared PostgreSQL** on port 5432 (in a container named §tbn-postgres-1§, used by other projects too), with a dedicated §prephub§ database and user, and a shared Redis for later with a §prephub:§ key prefix.

**Configuration:**
- The API reads **environment variables** (§apps/api/.env§), validated at start-up with **Zod** (typed, defaults, clear errors), with a committed §.env.example§.
- The web app has §.env.local§ (§API_URL§ and §SITE_URL§) and a §.env.example§; only §NEXT_PUBLIC_*§ values would reach the browser, and none are needed.
- The first admin's credentials come from env variables used **only by the seed script**; production refuses unsafe defaults and the log email provider.
- Ports: **5001** (API; macOS AirPlay owns 5000) and **3000** (web).
- Runtime-changeable **site settings** (name, banner) live in the **database**, with a typed registry in code.`, 4, ["environment-configuration", "cfg-validate-at-startup"]),
          lesson(G9, "prephub-docker-plan", "PrepHub: the Docker plan", "What the Docker phase will add.", ["Docker", "Dockerfile", "Compose"],
`The roadmap's Docker phase (Phase 10) will add, in this order:

1. **§apps/api/Dockerfile§**: multi-stage, Node 22 slim/alpine, production dependencies only, non-root user, exec-form CMD, health check on §/health§. Prisma needs its **engine binary** for the right platform and OpenSSL, and §prisma migrate deploy§ runs as a separate step before the API starts.
2. **§apps/web/Dockerfile§**: Next.js with §output: "standalone"§ for a small runtime image; server-side env vars read at run time (§API_URL§).
3. **§.dockerignore§** files in each app.
4. **§compose.yaml§** for local use: Postgres (volume + health check), Redis, API and web, plus a **worker** service (same API image, different command) once background jobs are durable.
5. **Environment per environment**: §.env.example§ for each, a documented variable list, validation that refuses unsafe production values.
6. **CI**: build, scan and push images tagged with the commit SHA.

The two apps stay **independent**: each has its own Dockerfile and lockfile, and nothing is shared between them, matching how they will be deployed separately.`, 5, ["docker-node-image", "docker-multistage-builds"]),
          lesson(G9, "prephub-secrets-and-environments-plan", "PrepHub: secrets and environments in production", "How values reach the running containers.", ["Config", "Security", "AWS"],
`Target for production (with the AWS phase):

- **One image per app, many environments**: staging and production run the **same tagged image**; only the environment differs.
- **Secrets** (database URL, JWT signing secret, email credentials) live in **AWS Secrets Manager**; the ECS task definition injects them as environment variables, and each service's **task role** can read only its own secrets.
- **Non-secret settings** (site URL, log level, CORS origins, queue URLs) live in the task definition or SSM parameters.
- **Validation at start-up** stops a container from running with missing or placeholder values; a failed start means the deployment rolls back.
- **Rotation**: the signing secret supports two keys during a switch; database credentials rotate through Secrets Manager.
- **Separate resources per environment**: databases, queues, buckets, keys.
- **Local development** keeps using untracked §.env§ files with fake values, and CI uses OIDC with no stored cloud keys.

The lessons in stages 5 and 6 are the checklist for this step.`, 4, ["cfg-secrets-in-containers", "aws-secrets-and-config"]),
        ],
      },
    ],
  },
];
