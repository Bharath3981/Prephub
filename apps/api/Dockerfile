# Multi-stage build: build with every dependency, ship only what is needed to run.

FROM node:22-bookworm-slim AS base
WORKDIR /app
# Prisma's query engine needs OpenSSL, which the slim image does not include.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# All dependencies. Only package files are copied first, so this layer stays cached until they change.
FROM base AS deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Generate the Prisma client and compile TypeScript to dist/.
FROM deps AS build
COPY prisma ./prisma
COPY src ./src
COPY tsconfig.build.json ./
RUN yarn prisma generate && yarn tsc -p tsconfig.build.json

# One-off jobs (migrations, content import). Has the Prisma CLI and tsx.
FROM build AS tools
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# Runtime dependencies only.
FROM base AS prod-deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean

# The image that serves traffic. Last stage, so it is the default target.
FROM base AS runner
ENV NODE_ENV=production
COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
# The generated Prisma client (built on the same base image, so the engine matches).
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/dist ./dist
# Do not run as root.
USER node
EXPOSE 5001
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||5001)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Run node directly (not through yarn) so it receives SIGTERM and shuts down cleanly.
CMD ["node", "dist/server.js"]
