# Redis example (simple)

One API reads 1,000 products either from Postgres or from Redis.

The database query is heavy on purpose: it counts and averages the reviews of each product (500,000 rows).
Redis saves the finished answer, so that work is not repeated.

```
Browser (public/index.html)  ->  Node API (server.js)  ->  Redis or Postgres
```

## Run

```bash
yarn install
```
```bash
yarn redis:up
```
```bash
yarn db:setup
```
```bash
yarn start
```

Open http://localhost:5006.

## Try

1. **Get from Redis**: the first time it comes from the database and is saved.
2. **Get from Redis** again: now it comes from Redis.
3. Wait 60 seconds (or **Clear Redis**) and try again.

## The idea (cache-aside)

1. Look in Redis.
2. Found? Return it.
3. Not found? Read the database.
4. Save it in Redis with an expiry time.

## Left out to keep it simple

Clearing the cache when data changes, handling Redis being down, and stopping many requests
from hitting the database at once.
