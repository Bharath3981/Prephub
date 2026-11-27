# Multi-stage build. The API must be running and reachable at API_URL while this image is built,
# because Next.js pre-renders pages with real data.

FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

FROM deps AS build
# Build-time settings. API_URL is also baked into the /api rewrites, so changing it needs a rebuild.
ARG API_URL
# Optional: where the /api rewrites point when the server runs somewhere the build cannot reach (AWS: inside the VPC).
# Empty means "same as API_URL" (next.config.ts falls back when it is unset or empty).
ARG API_REWRITE_URL=
ARG SITE_URL=http://localhost:3000
ENV API_URL=$API_URL API_REWRITE_URL=$API_REWRITE_URL SITE_URL=$SITE_URL NEXT_OUTPUT=standalone
COPY . .
# public/ may not exist in a fresh clone (git ignores empty folders).
RUN mkdir -p public && yarn build

FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
# The standalone output holds the server and only the node_modules it uses.
COPY --from=build --chown=node:node /app/.next/standalone ./
# Static files and public/ are not part of standalone (a CDN usually serves them).
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# The "Source code" panel on example pages reads files from src/.
COPY --from=build --chown=node:node /app/src ./src
USER node
EXPOSE 3000
CMD ["node", "server.js"]
