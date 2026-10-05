import { lesson, type CategoryDef } from "./types.js";

const G1 = "1. Getting started with caching";
const G2 = "2. Caching on the web";
const G3 = "3. Application caching patterns";
const G4 = "4. Invalidation and cache problems";
const G5 = "5. Redis fundamentals";
const G6 = "6. Redis in practice";
const G7 = "7. Rate limiting";
const G8 = "8. Running it in production";
const G9 = "9. Caching in PrepHub";

/** Caching, Redis and rate limiting from zero, in learning order. */
export const cacheBasics: CategoryDef[] = [
  {
    slug: "caching-redis",
    name: "Caching, Redis & Rate Limits",
    description: "",
    sections: [
      {
        slug: "concepts",
        name: "Concepts",
        kind: "CONCEPT",
        description: "Learn caching, Redis and rate limiting from the basics, in order, then see where PrepHub uses them.",
        entries: [
          // ------------------------------------------------------------------ 1. Getting started
          lesson(G1, "cache-why-and-what", "What is a cache, and why use one?", "Keep a copy of expensive results close to where they are needed.", ["Caching", "Basics"],
`A **cache** is a fast, temporary store of results you already computed or fetched, so the next request can skip the slow work.

Slow work worth avoiding: a database query, a call to another service, rendering a page, resizing an image, a heavy calculation.

§§§text
Without a cache:  request → database (50 ms) → response
With a cache:     request → cache hit (1 ms) → response
                  request → cache miss → database → store in cache → response
§§§

You gain **speed** (lower latency), **capacity** (the database sees fewer requests) and **resilience** (a stale copy can still be served if the source is down). You pay with **complexity** and the risk of **stale data**: the cache can disagree with the source of truth.

Golden rules: a cache is an **optimisation**, never the only copy of data; the app must still work (more slowly) if the cache is empty or down; and you only cache what you have **measured** to be slow or hot.`, 4, ["what-to-cache"]),
          lesson(G1, "cache-hits-misses-and-ratio", "Hits, misses and the hit ratio", "How to tell whether a cache is working.", ["Caching", "Basics"],
`- **Cache hit**: the data was in the cache.
- **Cache miss**: it was not, so the app fetched it from the source (and usually stored it).
- **Hit ratio** = hits ÷ (hits + misses). A ratio of 90% means nine requests in ten are served fast.

A cache with a low hit ratio just adds work. Reasons it can be low: keys that are too specific (every user or timestamp gets its own entry), **TTLs that are too short**, a cache that is **too small** and evicts useful items, or data that is rarely requested twice.

What to measure: hit ratio, **latency with and without** the cache, **evictions**, memory used, and how often the source is still called. Improve in this order: cache the right things, choose keys carefully, set a sensible TTL, then size the memory.`, 3),
          lesson(G1, "cache-layers", "The layers where caching happens", "From the browser to the database.", ["Caching", "Architecture"],
`A request can be answered at several levels. The closer to the user, the faster:

1. **Browser cache**: files and API responses kept on the device (controlled by HTTP headers).
2. **CDN / edge cache**: copies of static files and pages on servers around the world.
3. **Reverse proxy / gateway** (nginx, Varnish): caches whole responses in front of your app.
4. **Application cache**: in-process memory or a shared store like **Redis** for computed data.
5. **Database cache**: the database's own buffer pool and query cache; plus **materialised views**.
6. **CPU caches**: invisible to you, but the reason memory layout matters.

Use the **highest** layer that is safe for the data: a public image belongs on the CDN; a per-user dashboard cannot be shared and lives in the app cache; a price that must be exact should not be cached at all. Each layer you add multiplies the places stale data can hide, so know which ones you have.`, 4),
          lesson(G1, "cache-vocabulary", "Caching vocabulary: TTL, eviction and invalidation", "The words you will meet everywhere.", ["Caching", "Basics"],
`- **TTL (time to live)**: how long an entry may be kept. After that it **expires** and is treated as a miss.
- **Eviction**: removing entries when the cache is **full**, by a policy: **LRU** (least recently used), **LFU** (least frequently used), **FIFO**, random.
- **Invalidation**: deliberately removing or updating an entry because the source **changed**.
- **Warm / cold cache**: a warm cache already holds popular entries; a cold one (after a restart or deploy) is empty, so everything misses at first. **Cache warming** pre-loads it.
- **Stale**: older than the source of truth.
- **Cache key**: the string that identifies an entry (§user:42:profile§).
- **Hot key**: one entry requested far more than the rest.
- **Write-through / write-behind / cache-aside**: patterns for how writes and reads touch the cache (stage 3).`, 3, ["cache-invalidation"]),

          // ------------------------------------------------------------------ 2. Caching on the web
          lesson(G2, "cache-http-cache-control", "HTTP caching with Cache-Control", "Tell browsers and CDNs how long a response stays fresh.", ["Caching", "HTTP"],
`The server controls caching with response headers:

§§§http
Cache-Control: public, max-age=3600
Cache-Control: private, max-age=60
Cache-Control: no-store
Cache-Control: no-cache
§§§

- **§max-age=N§**: fresh for N seconds; during that time no request is made at all.
- **§public§**: shared caches (CDNs, proxies) may store it. **§private§**: only the user's own browser (personalised responses).
- **§no-store§**: never keep it (sensitive data).
- **§no-cache§**: you may store it, but you **must revalidate** with the server before reusing it (it does **not** mean "do not cache").
- **§s-maxage§**: a lifetime just for shared caches. **§stale-while-revalidate=N§**: serve the stale copy while fetching a fresh one in the background. **§immutable§**: the file will never change.

Never mark responses that depend on the logged-in user as §public§, and send **§Vary§** (for example §Vary: Cookie§ or §Accept-Encoding§) when the response changes with a request header.`, 5, ["http-caching", "http-caching-headers"]),
          lesson(G2, "cache-etag-conditional-requests", "ETags and conditional requests", "Validate instead of re-downloading.", ["Caching", "HTTP"],
`When a cached copy is **stale**, the client may not need the whole response again. It can **ask whether it changed**:

§§§http
GET /api/v1/posts/17
→ 200 OK
  ETag: "a1b2c3"

GET /api/v1/posts/17
If-None-Match: "a1b2c3"
→ 304 Not Modified          (no body: reuse your copy)
§§§

- An **ETag** is a fingerprint (often a hash) of the response body.
- **§Last-Modified§ / §If-Modified-Since§** do the same with a date.
- A **304** saves bandwidth and the cost of building the body, but the server still handles the request (it must at least compute or look up the ETag).

Many frameworks add ETags automatically (Express does for §res.send§/§res.json§). The same idea protects updates: **§If-Match§** with an ETag turns a write into "only if nobody changed it meanwhile".`, 4),
          lesson(G2, "cache-cdn-and-static-assets", "CDNs and static assets", "Cache files for a year by naming them by content.", ["Caching", "CDN"],
`A **CDN** (content delivery network) keeps copies of your files on servers near users, so a visitor in Sydney does not fetch from a server in Virginia. It also absorbs traffic spikes.

The best practice for built assets (JavaScript, CSS, images) is **fingerprinting**:

§§§text
app.3f9a1c.js     (the hash changes only when the content changes)
§§§

Then serve them with **§Cache-Control: public, max-age=31536000, immutable§** (one year). When you deploy new code the file name changes, so browsers fetch the new file immediately, and old files simply stop being requested. This is called **cache busting**. Frameworks (Next.js, Vite) do it for you.

HTML pages should have a **short** lifetime or use revalidation, because they point to the fingerprinted files. For API responses on a CDN, use §s-maxage§ and **purge** by URL or tag when content changes.`, 4),
          lesson(G2, "cache-stale-while-revalidate", "Stale-while-revalidate", "Serve something now, refresh in the background.", ["Caching", "Performance"],
`A powerful idea: when an entry expires, **do not make the user wait** for a fresh copy. Serve the **stale** one immediately and refresh it **in the background** so the next visitor gets new data.

It appears in many places:
- The HTTP directive **§stale-while-revalidate§**.
- **ISR in Next.js**: a page is rebuilt in the background after its revalidate time; visitors keep getting the cached page meanwhile.
- **TanStack Query** / SWR on the client: show cached data at once, refetch quietly, update when it arrives.
- Server caches: serve slightly old data and refresh asynchronously.

Trade-off: users may briefly see old data. It is ideal for content that tolerates seconds or minutes of staleness (articles, product listings) and wrong for things that must be exact (balances, stock at checkout). It also **protects the source**: only one refresh runs while many requests are served from the stale copy.`, 4),

          // ------------------------------------------------------------------ 3. Application caching patterns
          lesson(G3, "cache-in-memory-and-lru", "In-memory caching and LRU", "The simplest cache: a Map inside your process.", ["Caching", "Node.js"],
`The cheapest cache lives in your app's memory.

§§§js
const cache = new Map();                          // key → { value, expiresAt }

function getCached(key, ttlMs, load) {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;
  const value = load();
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}
§§§

Fast (no network) but with limits:
- **Per process**: with three servers you have three separate caches, with different contents.
- **Lost on restart**, and **duplicated** memory across instances.
- It must be **bounded**: an unbounded Map is a **memory leak**. Use an **LRU** cache (evict the least recently used when full), for example the §lru-cache§ package.

Good for tiny, hot, rarely-changing data (config, feature flags, compiled templates). For data shared across servers, use a **shared cache** such as Redis.`, 4),
          lesson(G3, "cache-aside-pattern", "The cache-aside pattern", "The app manages the cache itself: check, load, store.", ["Caching", "Patterns"],
`**Cache-aside** (lazy loading) is the most common pattern, and the cache stays **optional**.

§§§js
async function getUser(id) {
  const key = "user:" + id;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);              // 1. hit

  const user = await db.user.findUnique({ where: { id } });   // 2. miss: ask the source
  if (user) await redis.set(key, JSON.stringify(user), "EX", 300);   // 3. store with a TTL
  return user;
}

async function updateUser(id, data) {
  await db.user.update({ where: { id }, data });
  await redis.del("user:" + id);                       // invalidate on write
}
§§§

Pros: only requested data is cached; if the cache fails the app still works. Cons: the **first request is slow** (a miss), and between the database write and the delete there is a tiny window of staleness. Always **delete** the key on update (rather than updating it) to avoid races that leave old values in the cache.`, 5, ["cache-aside"]),
          lesson(G3, "cache-write-patterns", "Read-through, write-through and write-behind", "Other ways to keep cache and database in step.", ["Caching", "Patterns"],
`- **Cache-aside**: the application talks to both cache and database (previous lesson).
- **Read-through**: the application talks **only to the cache**; on a miss the cache itself loads from the database. The loading code lives in the cache layer.
- **Write-through**: every write goes to the cache **and** the database **synchronously**. The cache is always current, writes are slower.
- **Write-behind (write-back)**: writes go to the cache and are saved to the database **later, in batches**. Very fast writes, but data can be **lost** if the cache dies before the flush. Rarely appropriate for important data.
- **Write-around**: writes go straight to the database and skip the cache; the next read will miss and load it.

Choose by what hurts: read-heavy with tolerable staleness → cache-aside; must always read fresh data you just wrote → write-through; huge write volume of low-value data (counters, analytics) → write-behind.`, 4),
          lesson(G3, "cache-key-design", "Designing cache keys", "Predictable, specific, versionable.", ["Caching", "Design"],
`A good key identifies **exactly** what the value depends on, and nothing more.

§§§text
user:42:profile
posts:list:page=2:limit=20:sort=-created:v3
tenant:7:report:2026-10
§§§

Rules:
- **Namespace** with a prefix and colons so keys are readable and groupable (§app:entity:id:variant§).
- Include **every input** that changes the value (page, filters, language, tenant, role). Forgetting one serves **the wrong data to the wrong user**: a classic security bug.
- Keep keys **short** (they cost memory) but readable.
- **Normalise** inputs (sort query parameters, lowercase) so equal requests share a key.
- Add a **version** (§v3§) so you can invalidate everything by bumping it, and to avoid reading old formats after a deploy.
- **Never put secrets or personal data** in the key (keys appear in logs and monitoring).

For personalised data, either include the **user id** in the key or do not cache it in a shared layer.`, 4),
          lesson(G3, "cache-ttl-and-negative-caching", "Choosing a TTL, and caching \"not found\"", "How long is long enough?", ["Caching", "Design"],
`**TTL choice**: ask "how stale may this be, and what does a miss cost?".
- Almost never changes (countries list): hours to days.
- Changes now and then (a blog post): minutes.
- Hot and costly (a trending list): seconds can already remove most load.
- Must be exact: do not cache, or invalidate on every change.

Add **jitter** (a small random amount to each TTL) so many keys do not expire at the same instant and cause a burst of misses.

**Negative caching**: also cache **"does not exist"** results, with a **short** TTL. Without it, requests for ids that do not exist (a bot probing, a deleted item) hit the database every time (**cache penetration**). Store a marker value (§"__none__"§) for 30-60 seconds.

Remember that a TTL is a **safety net**: even with explicit invalidation, give every key a TTL so mistakes eventually heal.`, 4),
          lesson(G3, "cache-what-to-cache", "What to cache, and what not to", "A decision guide.", ["Caching", "Design"],
`**Good candidates**
- Read-heavy, rarely changing data: content, catalogues, settings, reference lists.
- Results of **expensive** queries, aggregations and API calls.
- Rendered fragments or pages.
- Session and permission lookups that happen on every request.
- Data from slow or rate-limited **third-party APIs**.

**Poor candidates**
- Data that **must be exact now**: balances, stock at checkout, permissions right after a change (unless invalidated reliably).
- Data that changes on **every** request, or is almost never requested twice (low hit ratio).
- **Large** objects you rarely reuse.
- **Per-user** data in a **shared** cache without the user in the key.
- Secrets and anything you may not store a second copy of (privacy rules).

First **measure**: profile to find the slow spot, and try cheaper fixes (an index, a better query, fewer round trips) before adding a cache.`, 4, ["what-to-cache"]),

          // ------------------------------------------------------------------ 4. Invalidation and problems
          lesson(G4, "cache-invalidation-strategies", "Invalidation strategies", "TTL, explicit deletes, versioned keys and tags.", ["Caching", "Invalidation"],
`"There are only two hard things in computer science: cache invalidation and naming things."

Strategies, from simplest to most precise:

1. **TTL only**: let entries expire. Simple; data is stale up to the TTL.
2. **Delete on write**: when the source changes, delete the keys that depend on it. Precise, but you must know **every** affected key (a list page, a detail page, a search result...).
3. **Versioned keys / namespaces**: keep a counter (§content:version§ = 12) inside the key (§content:v12:…§). Any change **increments** the counter, which instantly orphans every old key (they expire by TTL). One cheap operation invalidates everything related.
4. **Tags**: label entries (§posts§, §user:42§) and purge by tag (Next.js §revalidateTag§, CDN surrogate keys).
5. **Event-driven**: publish "entry changed" and let subscribers clear their caches (pub/sub).

Combine them: **explicit invalidation for freshness plus a TTL as a safety net**. Prefer invalidating **too much** over too little: a few extra misses cost far less than serving wrong data.`, 5, ["cache-invalidation"]),
          lesson(G4, "cache-stampede-and-single-flight", "Cache stampede and single flight", "When a hot key expires and everyone rebuilds it at once.", ["Caching", "Performance"],
`A popular key expires. Within milliseconds **hundreds of requests miss together**, and all of them hit the database to rebuild the same value: the **cache stampede** (thundering herd). The database slows down, requests pile up, and the spike can bring the system down.

Defences:
- **Single flight (request coalescing)**: the first miss starts the load; every other request for the same key **waits for that one result** instead of loading again.

§§§js
const inFlight = new Map();
function singleFlight(key, load) {
  if (!inFlight.has(key)) inFlight.set(key, load().finally(() => inFlight.delete(key)));
  return inFlight.get(key);
}
§§§

- A short **lock** in Redis (§SET key NX PX 5000§) so only one process rebuilds across servers.
- **Jittered TTLs** so keys do not expire together.
- **Stale-while-revalidate**: serve the old value while one request refreshes it.
- **Proactive refresh**: re-load popular keys shortly **before** they expire.`, 5, ["cache-stampede"]),
          lesson(G4, "cache-consistency-and-staleness", "Consistency and staleness", "Accepting that a cache is a copy.", ["Caching", "Design"],
`A cache is a **copy**, so it can be wrong. Decide how wrong is acceptable for each piece of data and design for that.

Typical races:
- **Update/delete race**: reader A misses and reads the old row; writer B updates the row and deletes the key; A then stores the **old** value. Mitigations: short TTLs, deleting (not setting) on write, version numbers on values, or "delete again after a short delay".
- **Replica lag**: reading from a database replica right after a write returns old data, which then gets cached.
- **Multiple layers**: browser + CDN + app cache + database each hold copies; a purge at one layer does not clear the others.

Principles: make the **database the single source of truth**; never write cache-only data; prefer **eventual consistency** with a clear upper bound (TTL) for content; for strict needs (money, permissions) read from the source or invalidate synchronously; and **document the staleness** of each cached thing so everyone knows what to expect.`, 4),
          lesson(G4, "cache-penetration-hot-keys-avalanche", "Penetration, hot keys and avalanche", "Three more failure patterns.", ["Caching", "Reliability"],
`- **Cache penetration**: repeated requests for data that does **not exist** miss every time and always reach the database (often a deliberate attack). Fix: **negative caching**, input validation, a **Bloom filter** of valid ids, and rate limiting.
- **Hot key**: a single entry gets enormous traffic, overwhelming the one cache node that owns it. Fix: a tiny **in-process cache** in front (a second level), replicating the key under several names (§key#1§…§key#8§), or splitting counters.
- **Cache avalanche**: **many keys expire at once** (same TTL, or the whole cache restarted), so the database suddenly takes all the load. Fix: **jittered TTLs**, **warm up** the cache after restarts, run Redis with high availability, and put **rate limits and circuit breakers** in front of the database so it degrades instead of collapsing.

All three share a remedy: protect the source with **limits**, and make sure it can survive an **empty cache**, because one day the cache will be empty.`, 4),

          // ------------------------------------------------------------------ 5. Redis fundamentals
          lesson(G5, "redis-what-it-is", "What is Redis?", "An in-memory data store with rich data types.", ["Redis", "Basics"],
`**Redis** (Remote Dictionary Server) is an **in-memory** data store. It keeps data in RAM, so reads and writes take well under a millisecond, and it offers far more than a key-value map: lists, sets, sorted sets, hashes, streams, counters, geospatial indexes and more.

Typical uses:
- **Cache** in front of a database or API.
- **Session store**.
- **Rate limiting** counters.
- **Queues and job processing** (BullMQ, Sidekiq-style).
- **Leaderboards** and rankings (sorted sets).
- **Pub/sub** messaging and real-time features.
- **Distributed locks** and coordination.

It is **single-threaded** for commands (no locks, predictable), can **persist** to disk, supports **replication** and **clustering**, and is used through simple text commands (§SET§, §GET§…) over TCP. Think of it as a **data structure server** that your applications share.`, 4, ["what-is-redis"]),
          lesson(G5, "redis-install-and-cli", "Running Redis and the command line", "Install it, talk to it, see what is inside.", ["Redis", "Tooling"],
`Install with a package manager (§brew install redis§, §apt install redis§) or run it in Docker, then:

§§§bash
redis-server                 # start it (default port 6379)
redis-cli                    # open an interactive prompt
§§§

§§§text
127.0.0.1:6379> SET greeting "hello"
OK
127.0.0.1:6379> GET greeting
"hello"
127.0.0.1:6379> EXPIRE greeting 60        # delete it after 60 seconds
(integer) 1
127.0.0.1:6379> TTL greeting
(integer) 58
127.0.0.1:6379> DEL greeting
(integer) 1
§§§

Useful commands: §PING§, §KEYS pattern§ (**never in production**, it blocks: use **§SCAN§**), §INFO§ (server stats), §MONITOR§ (live commands: debugging only), §DBSIZE§, §TYPE key§, §FLUSHDB§ (deletes everything: dangerous).

If several projects share one Redis, give each a **key prefix** (§prephub:§) so they never collide, and never run §FLUSHALL§ on a shared instance.`, 4),
          lesson(G5, "redis-strings-and-counters", "Strings, counters and expiry", "The most used type, and the foundation of caching.", ["Redis", "Data types"],
`A **string** holds any bytes: text, a number, serialised JSON up to 512 MB.

§§§text
SET user:42:name "Ada"
GET user:42:name
SET session:abc "{\\"userId\\":42}" EX 900        # with a 15-minute expiry
SET lock:report NX PX 5000                      # only if it does not exist (NX), for 5 s: a lock
INCR page:views                                  # atomic counter: 1, 2, 3...
INCRBY cart:42:total 250
MSET a 1 b 2    /    MGET a b                   # several keys at once
§§§

**Atomic counters** are why Redis is great for rate limits and statistics: §INCR§ is safe even with thousands of concurrent callers, because commands run one at a time.

Set the value and its expiry **together** (§SET key value EX seconds§) rather than with two commands, so a crash between them cannot leave a key that never expires. Values are **strings**: numbers come back as text.`, 4, ["redis-data-types"]),
          lesson(G5, "redis-hashes-lists-sets", "Hashes, lists and sets", "Structured values without serialising JSON.", ["Redis", "Data types"],
`**Hash**: a map of fields inside one key; good for objects you update partially.
§§§text
HSET user:42 name "Ada" role "EDITOR" logins 3
HGET user:42 role
HINCRBY user:42 logins 1
HGETALL user:42
§§§

**List**: an ordered sequence; push and pop at both ends. A simple **queue**.
§§§text
RPUSH jobs "email:1" "email:2"
LPOP jobs                  # "email:1" (BLPOP waits until an item exists)
LRANGE jobs 0 -1
§§§

**Set**: unique, unordered members; fast membership and set maths.
§§§text
SADD online 42 7 42        # 42 is stored once
SISMEMBER online 7
SMEMBERS online   SCARD online   SINTER a b   SUNION a b
§§§

Pick a **hash** when you read single fields often, and a **JSON string** when you always read and write the whole object.`, 5),
          lesson(G5, "redis-sorted-sets-streams-and-more", "Sorted sets, streams and special types", "Rankings, event logs and cheap statistics.", ["Redis", "Data types"],
`**Sorted set (ZSET)**: unique members, each with a numeric **score**, always kept in score order.
§§§text
ZADD leaderboard 1500 "ada" 1320 "grace" 990 "linus"
ZREVRANGE leaderboard 0 2 WITHSCORES     # the top three
ZINCRBY leaderboard 50 "grace"
ZRANK leaderboard "linus"
§§§
Uses: leaderboards, **delayed jobs** (score = run time), **sliding-window rate limits** (score = timestamp), time-ordered feeds.

**Stream**: an append-only **log** of events with ids, **consumer groups** and acknowledgements (§XADD§, §XREADGROUP§, §XACK§): a lightweight Kafka-style queue.

**Bitmaps** (a bit per id: "was user 12345 active today?" in one bit), **HyperLogLog** (count **unique** visitors approximately in 12 KB: §PFADD§, §PFCOUNT§), **Geospatial** indexes (§GEOADD§, §GEOSEARCH§), **JSON** and **search** modules.

Choosing the right structure often removes whole chunks of application code.`, 5, ["redis-data-types"]),
          lesson(G5, "redis-expiry-and-eviction", "Expiry and eviction", "How Redis frees memory.", ["Redis", "Memory"],
`Two different things:

**Expiry**: keys with a TTL are deleted when it runs out (§EXPIRE key 60§, §SET … EX 60§, §TTL key§, §PERSIST key§). Redis removes them **lazily** (when touched) and with a background sampler, so an expired key may briefly still use memory.

**Eviction**: when memory reaches **§maxmemory§**, the **§maxmemory-policy§** decides what happens:
- **§noeviction§**: refuse writes with an error (the default; fine for a database, bad for a cache).
- **§allkeys-lru§** / **§allkeys-lfu§**: evict the least recently / frequently used key: the usual **cache** choice.
- **§volatile-lru§ / §volatile-ttl§ …**: evict only keys that have a TTL.
- **§allkeys-random§**, **§volatile-random§**.

§§§text
maxmemory 512mb
maxmemory-policy allkeys-lru
§§§

For a **cache**: set a memory limit and **allkeys-lru**. For a Redis that also holds queues or sessions you cannot lose, do **not** share it with the cache (or use a policy that spares them): an evicted job is a lost job.`, 5, ["redis-eviction-and-ttl"]),
          lesson(G5, "redis-persistence-and-durability", "Persistence: RDB, AOF and durability", "Surviving a restart.", ["Redis", "Operations"],
`Redis lives in memory, but can write to disk so data survives a restart.

- **RDB snapshots**: a compact point-in-time file written every N changes or seconds. Fast to load, small, but you can **lose the last few minutes** of writes.
- **AOF (append-only file)**: logs **every write**; replayed on start. §appendfsync everysec§ loses at most about a second; §always§ is safest and slowest. Bigger files (Redis rewrites them periodically).
- **Both** together is common for important data. **Neither** is fine for a pure cache that can be rebuilt.

Durability is also about **replication**: copies on other servers survive the loss of one machine.

Questions to ask: "If Redis restarted empty right now, what breaks?" If the answer is "nothing, just slower" it is a cache. If it is "we lose jobs/sessions", enable persistence and replication, or keep that data in a database.`, 4, ["redis-persistence"]),
          lesson(G5, "redis-transactions-pipelines-lua", "Transactions, pipelines and Lua scripts", "Doing several things together.", ["Redis", "Advanced"],
`Each Redis command is atomic. Sometimes you need several at once:

- **Pipelining**: send many commands **without waiting** for each reply. It is about **speed** (fewer round trips), not atomicity.
- **MULTI / EXEC**: queue commands and run them **together, in order, with nothing in between**. (No rollback if one fails.) **WATCH key** makes it conditional ("only if this key did not change"): optimistic locking.
- **Lua scripts** (§EVAL§): run logic **on the server**, atomically. Ideal for "read, decide, write" steps such as a rate limiter or releasing a lock only if you own it.

§§§lua
-- release a lock only if the stored value is mine
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0
§§§

Because Redis is single-threaded, **a slow script blocks everyone**: keep scripts short. In a cluster, all keys used by one script/transaction must live in the same hash slot.`, 5, ["redis-single-threaded"]),
          lesson(G5, "redis-pubsub", "Pub/sub", "Fire-and-forget messages between processes.", ["Redis", "Messaging"],
`**Publish/subscribe**: publishers send a message to a **channel**; every subscriber currently listening receives it.

§§§text
SUBSCRIBE news            # connection A waits
PUBLISH news "deployed"   # connection B: A receives the message
§§§

Good for: telling every server to **clear a local cache**, live notifications, WebSocket fan-out across several servers (each server subscribes and forwards to its own clients).

Limits: pub/sub is **at-most-once and not stored**: if a subscriber is disconnected it **misses** the message, and nothing is kept for later. For reliable delivery use **Streams** (consumer groups, acknowledgements) or a real message broker (SQS, RabbitMQ, Kafka). A connection in subscribe mode cannot run normal commands, so use a **dedicated connection** for subscribing.`, 3),

          // ------------------------------------------------------------------ 6. Redis in practice
          lesson(G6, "redis-node-ioredis", "Using Redis from Node.js", "Connecting, commands and handling failure.", ["Redis", "Node.js"],
`§§§js
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL, {
  keyPrefix: "prephub:",              // every key gets this prefix: safe on a shared server
  maxRetriesPerRequest: 2,            // do not hang forever when Redis is down
  enableOfflineQueue: false,          // fail fast instead of queuing commands
});
redis.on("error", (err) => logger.warn({ err }, "redis error"));    // an unhandled error event crashes the process

await redis.set("greeting", "hello", "EX", 60);
const value = await redis.get("greeting");              // "hello" or null
await redis.incr("visits");
await redis.hset("user:42", { name: "Ada", role: "EDITOR" });
await redis.quit();                                      // on shutdown
§§§

Habits: **one shared connection** per process (not per request); **always** attach an §"error"§ listener; set **timeouts**; wrap cache calls so a Redis failure **falls back** to the source instead of failing the request; use §SCAN§ not §KEYS§; and close the connection during **graceful shutdown**.`, 5),
          lesson(G6, "redis-cache-with-fallback", "A resilient Redis cache", "Cache that can never take the app down.", ["Redis", "Caching"],
`The cache must be **optional**: if Redis is slow or down, serve from the database.

§§§js
async function cached(key, ttlSeconds, load) {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit);
  } catch (err) {
    logger.warn({ err, key }, "cache read failed");        // degrade, do not fail
  }

  const value = await singleFlight(key, load);             // one load per key at a time
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds + jitter());
  } catch (err) {
    logger.warn({ err, key }, "cache write failed");
  }
  return value;
}
§§§

Ingredients: **try/catch around every cache call**, a **timeout**, **single flight** against stampedes, **jittered TTLs**, **versioned keys** for easy invalidation, and **metrics** (hits, misses, errors). Add a **circuit breaker** so a dead Redis is skipped for a few seconds instead of timing out on every request.`, 5, ["cache-aside", "cache-stampede"]),
          lesson(G6, "redis-sessions-and-locks", "Redis for sessions and distributed locks", "Shared state across servers.", ["Redis", "Patterns"],
`**Sessions**: store §session:<id>§ → user data with a TTL equal to the session lifetime (§EXPIRE§ on each use for sliding expiry). Any server can read it, logout is just §DEL§, and a user can be signed out everywhere by deleting their sessions. Make sure this Redis is **persistent or replicated** if losing sessions would hurt.

**Distributed lock**: make sure only one process does a job (a nightly task on three servers).

§§§text
SET lock:nightly <unique-token> NX PX 30000     # acquire: only if free, expires in 30 s
... do the work ...
release with a Lua script: delete the key only if it still holds MY token
§§§

Rules: always set a **TTL** (a crashed holder must not lock forever), store a **unique token** and release only your own lock, and keep the work shorter than the TTL (or extend it). Locks based on one Redis are fine for efficiency ("avoid doing it twice") but **not** a guarantee of correctness ("never, under any failure"): for money-critical exclusion use **database constraints** or transactions. **Redlock** across several nodes has well-known caveats.`, 5),
          lesson(G6, "redis-queues-leaderboards-counters", "Queues, leaderboards and counters", "Three everyday Redis recipes.", ["Redis", "Patterns"],
`**Job queue**: libraries like **BullMQ** build on Redis lists/streams/sorted sets to give delayed jobs, retries with backoff, concurrency limits, priorities and dashboards. A producer §queue.add("email", data)§; a **worker** process handles it. Great for sending email, resizing images, imports. Remember: if Redis is not persistent, queued jobs can vanish.

**Leaderboard**: a sorted set. §ZINCRBY board 10 user§ on every score, §ZREVRANGE board 0 9 WITHSCORES§ for the top ten, §ZREVRANK§ for a user's position: all in logarithmic time even with millions of users.

**Counters and statistics**: §INCR§ for views and likes (flush totals to the database in batches), **HyperLogLog** for unique visitors, **bitmaps** for daily activity, **sets** for "who is online".

All three rely on Redis's strengths: atomic operations, speed, and structures that match the problem.`, 4),

          // ------------------------------------------------------------------ 7. Rate limiting
          lesson(G7, "rl-why-and-where", "Why rate limiting, and where to put it", "Protect the service and keep it fair.", ["Rate Limiting", "Basics"],
`A **rate limit** caps how many requests a client may make in a period. It protects against:

- **Abuse and attacks**: brute-force logins, credential stuffing, scraping, denial of service.
- **Accidents**: a buggy client in a retry loop.
- **Unfairness**: one heavy customer starving everyone.
- **Cost**: expensive endpoints or paid third-party calls.

Where to enforce (you can combine layers):
1. **Edge / CDN / WAF**: cheapest; blocks floods before they reach you.
2. **API gateway / reverse proxy** (nginx, Kong, AWS API Gateway): per-route and per-key limits.
3. **Application middleware**: knows **users**, roles and plans; can limit by account and endpoint.
4. **Per-dependency limits**: do not exceed what a third-party API or your database can take.

Different endpoints deserve different limits: **login and password reset** very strict, **search** moderate, **static reads** generous.`, 4, ["rate-limit-redis"]),
          lesson(G7, "rl-algorithms-explained", "Rate-limiting algorithms", "Fixed window, sliding window, token bucket, leaky bucket.", ["Rate Limiting", "Algorithms"],
`**Fixed window**: count requests per calendar window (a minute); reset at the boundary. Simple and cheap, but allows a **double burst** at the edge (100 at 12:00:59 and 100 at 12:01:00).

**Sliding window log**: store the timestamp of each request; count those in the last N seconds. Exact, but memory grows with traffic.

**Sliding window counter**: combine the current and previous fixed windows, weighted by how far into the current one you are. Almost exact, very cheap.

**Token bucket**: a bucket holds up to B tokens and refills at R per second; each request takes one. Allows **bursts** up to B, then a steady rate R. The most popular for APIs.

**Leaky bucket**: requests enter a queue that drains at a **constant** rate; overflow is rejected. Smooths traffic into an even flow.

Choose: fixed window for simple coarse limits; sliding counter for accuracy at low cost; token bucket when short bursts are fine; leaky bucket when the downstream needs a smooth rate.`, 5, ["rate-limiting-algorithms"]),
          lesson(G7, "rl-redis-implementation", "Rate limiting with Redis", "Atomic counters shared by every server.", ["Rate Limiting", "Redis"],
`Counters in memory are per process; behind a load balancer each server would count separately. **Redis** gives one shared, atomic counter.

**Fixed window with INCR + EXPIRE**

§§§js
async function allow(key, limit, windowSeconds) {
  const bucket = key + ":" + Math.floor(Date.now() / 1000 / windowSeconds);
  const count = await redis.incr(bucket);                 // atomic
  if (count === 1) await redis.expire(bucket, windowSeconds);
  return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
}
§§§

A subtle bug: if the process dies between §INCR§ and §EXPIRE§ the key never expires. Fix with a **Lua script** (or §SET key 0 EX n NX§ first) so both steps are atomic.

**Sliding window with a sorted set**: §ZADD key now now§, §ZREMRANGEBYSCORE key 0 now-window§, §ZCARD key§ inside one script. **Token bucket** is a small Lua script that stores tokens and the last refill time.

Libraries do this well: **§express-rate-limit§** with the Redis store, **§rate-limiter-flexible§**. Use them rather than hand-rolling for production.`, 5, ["rate-limit-redis"]),
          lesson(G7, "rl-keys-and-identification", "Who are you limiting?", "IP, user, API key, or a mix.", ["Rate Limiting", "Design"],
`The **key** you count by decides whom the limit applies to.

- **IP address**: works before login, but many people share one IP (offices, mobile carriers), and attackers rotate IPs. Behind a proxy, read the real client IP from §X-Forwarded-For§ **only from trusted proxies** (§app.set("trust proxy", …)§), or a spoofed header lets anyone bypass the limit.
- **User id**: fairer for logged-in traffic.
- **API key / token**: for public APIs and plans.
- **Account + endpoint**: login attempts per **email** as well as per IP (stops an attacker spreading guesses across IPs).
- **Combined**: a global IP limit **and** a stricter per-account limit.

Different **tiers** (free vs paid) get different limits. Keep limits in **configuration**, document them, and apply the strictest to authentication endpoints.`, 4),
          lesson(G7, "rl-responses-429-retry-after", "Responding to a rate-limited request", "429, Retry-After and friendly headers.", ["Rate Limiting", "REST"],
`When the limit is hit, answer clearly:

§§§http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
RateLimit-Limit: 100
RateLimit-Remaining: 0
RateLimit-Reset: 30
Content-Type: application/json

{ "success": false, "error": { "code": "RATE_LIMITED", "message": "Too many requests. Try again in 30 seconds." } }
§§§

- **§429§** is the correct status; **§Retry-After§** tells well-behaved clients when to come back (seconds or a date).
- The **§RateLimit-*§** headers (also seen as §X-RateLimit-*§) let clients pace themselves **before** they are blocked.
- Keep the error body in your normal error format.
- **Log** rate-limit events (and alert on spikes).
- Decide the **failure mode**: if Redis is down, **fail open** (allow requests, accept risk) for general endpoints, or **fail closed** (block) for sensitive ones such as login.

**Clients** should respect §Retry-After§ and retry with **exponential backoff and jitter**.`, 4, ["rate-limit-response"]),
          lesson(G7, "rl-express-example", "Rate limiting in an Express app", "A practical middleware setup.", ["Rate Limiting", "Express"],
`§§§js
import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";

const make = (opts) =>
  rateLimit({
    windowMs: opts.windowMs,
    limit: opts.limit,
    standardHeaders: "draft-7",            // RateLimit-* headers
    legacyHeaders: false,
    store: new RedisStore({ sendCommand: (...args) => redis.call(...args), prefix: "rl:" + opts.name + ":" }),
    keyGenerator: opts.key,                // how to identify the caller
    handler: (req, res) => res.status(429).json({ success: false, error: { code: "RATE_LIMITED", message: "Too many requests" } }),
  });

app.set("trust proxy", 1);                                              // behind one proxy
app.use("/api/v1/auth/login", make({ name: "login", windowMs: 15 * 60_000, limit: 10, key: (req) => req.ip + ":" + (req.body?.email ?? "") }));
app.use("/api/v1/delivery/search", make({ name: "search", windowMs: 60_000, limit: 60, key: (req) => req.ip }));
app.use("/api/v1", make({ name: "global", windowMs: 60_000, limit: 600, key: (req) => req.ip }));
§§§

Register the **strict, specific** limiters first, then the general one. Test with a loop of requests and check the headers.`, 5),
          lesson(G7, "rl-throttling-quotas-backpressure", "Rate limiting, throttling, quotas and backpressure", "Related ideas, different jobs.", ["Rate Limiting", "Architecture"],
`- **Rate limiting**: reject (429) requests beyond a rate.
- **Throttling**: **slow down** instead of rejecting: queue or delay requests to keep a steady pace.
- **Quota**: a **total allowance** per longer period (10,000 calls a month on a plan), often billed or reset monthly.
- **Concurrency limit**: cap how many requests are processed **at the same time** (protects a database pool or a slow dependency).
- **Load shedding**: when overloaded, **drop low-priority** work deliberately to keep the important work alive.
- **Backpressure**: a slow consumer tells the producer to slow down (streams do this; queues use bounded sizes).
- **Circuit breaker**: stop calling a failing dependency for a while.

A resilient service combines them: limits at the edge, concurrency limits around scarce resources, timeouts and breakers around dependencies, and queues to smooth bursts of background work.`, 4, ["rate-limit-vs-lockout"]),

          // ------------------------------------------------------------------ 8. Production
          lesson(G8, "redis-high-availability", "High availability: replication, Sentinel and Cluster", "What happens when a Redis server dies.", ["Redis", "Operations"],
`A single Redis server is a **single point of failure**.

- **Replication**: replicas copy the primary asynchronously. They serve reads and can be **promoted** if the primary fails. (Asynchronous means the last writes may be lost on failover.)
- **Redis Sentinel**: monitors primary and replicas, **detects failure and promotes** a replica automatically, and tells clients the new address. Gives availability, not extra capacity.
- **Redis Cluster**: **shards** the keys over several primaries (16,384 **hash slots**), each with replicas: more memory and throughput **and** failover. Multi-key commands only work when the keys share a slot (use **hash tags** such as §{user:42}:cart§).
- **Managed services** (AWS **ElastiCache**/MemoryDB, Redis Cloud, Upstash) handle failover, backups and patching for you.

Decide from the data: a **cache** can often tolerate an outage (the app falls back to the database); **queues and sessions** need replication or a database behind them.`, 5),
          lesson(G8, "redis-monitoring-and-security", "Monitoring and securing Redis", "What to watch, and how not to get hacked.", ["Redis", "Operations", "Security"],
`**Monitor** (INFO, plus your metrics tool):
- **Hit ratio** (§keyspace_hits§ vs §keyspace_misses§), **evicted_keys**, **expired_keys**.
- **Memory** used vs §maxmemory§, **fragmentation**.
- **Latency** and slow commands (§SLOWLOG GET§), connected clients, blocked clients.
- **Replication lag** and persistence status.

**Avoid slow commands** on big data: §KEYS *§, §SMEMBERS§ on a huge set, §FLUSHALL§. Use §SCAN§-family commands. Watch for **big keys** (a 50 MB value blocks the server while it moves) and **hot keys**.

**Security**: never expose Redis to the internet. Bind to private interfaces, put it in a **private network** with security groups, require **authentication** (§requirepass§ or ACL users), enable **TLS** across networks, **disable or rename dangerous commands**, and keep it updated. Many breaches came from open, password-less Redis instances.`, 5),
          lesson(G8, "cache-strategy-checklist", "A caching strategy checklist", "Questions to ask before and after adding a cache.", ["Caching", "Design"],
`**Before**
- Did I **measure**? What is slow, how often, and what would a hit save?
- Could an **index, query change or fewer calls** solve it more simply?
- How **stale** may this data be? Who is hurt by old data?

**Design**
- Which **layer** (CDN, HTTP headers, app cache)? Which pattern (cache-aside...)?
- Cache **key**: contains every input that changes the value (user, tenant, language)? Versioned?
- **TTL** with jitter; **negative caching**; **maximum size** and eviction.
- **Invalidation**: who clears it, on which events, and is there a TTL as safety net?
- **Stampede** protection; behaviour on a **cold start**.
- **Failure**: what happens if the cache is down, slow, or wrong?

**After**
- **Metrics**: hit ratio, latency, evictions, errors. **Alerts**.
- **Tests** for hit, miss, expiry, invalidation and failure.
- **Documentation**: what is cached, for how long, and how to clear it.

If you cannot answer "how do I invalidate this?", do not cache it yet.`, 4),

          // ------------------------------------------------------------------ 9. In PrepHub
          lesson(G9, "prephub-http-caching", "PrepHub: HTTP caching on the public API", "Cache-Control, ETag and 304 on read-only endpoints.", ["Caching", "HTTP"],
`The **Delivery API** (public, read-only) sends caching headers so browsers, proxies and the website can reuse responses:

- **§Cache-Control§** with a short **max-age** for shared caches, because content changes only when an editor publishes.
- An **ETag** on responses: a client that repeats the request with §If-None-Match§ gets **§304 Not Modified§** with no body.
- **§Vary§** on anything that depends on who is asking (a logged-in editor sees draft-only content as a guest does not, so those responses are never shared).
- Responses that depend on the visitor are **§no-store§/private**.
- Hidden or draft content answers **404**, never 403, and is never put in a shared cache.

This costs nothing extra to run: no new infrastructure, and it already removes repeat work for popular pages.`, 4, ["rest-caching"]),
          lesson(G9, "prephub-nextjs-data-cache", "PrepHub: the website's data cache and on-demand refresh", "Next.js caches API responses and purges them by tag.", ["Caching", "Next.js"],
`The Next.js website calls the API from Server Components. Each call is cached by Next.js's **data cache** for **60 seconds** and **tagged** (§content§, §settings§).

When an admin saves a change, a **Server Action** runs §revalidateTag("content")§, so the next visitor triggers a refresh and sees the update within seconds instead of waiting for the minute to pass: **time-based expiry as a safety net plus on-demand invalidation** for freshness (the strategy recommended in the invalidation lesson).

Layers involved: the **browser** cache (headers), the **Next.js data cache** (server), and the **API's** HTTP headers. The entry page is rendered per request (because of the editor-only edit icon) but its **data** is still served from the tagged cache.`, 4, ["next-caching-explained", "cache-invalidation-strategies"]),
          lesson(G9, "prephub-redis-plans", "PrepHub: what was built, removed and planned for Redis", "Honest notes on what is and is not implemented.", ["Redis", "Caching", "Rate Limiting"],
`Where the project stands:

- **Built, then removed (to redo later):** a Redis cache for the public API with **versioned keys**, **single flight**, **graceful degradation** (the API worked with Redis down) and an event bus that bumped the version when content changed. It was removed on purpose so caching can be learned and added again as its own step.
- **Planned: rate limiting** with a Redis store: strict limits on login, forgot-password and search, a general limit on the public API, answers with **429 + Retry-After**. Today only **account lockout** after repeated login failures exists, which is a different tool (it protects one account, not the service).
- **Planned: caching the session lookup.** The API checks the session in the database on **every** authenticated request, which is what makes revocation instant. A short-lived Redis cache of that lookup (invalidated on logout, disable and role change) would cut the cost.
- **Local note:** Redis runs locally and is **shared with other projects**, so PrepHub would use the **§prephub:§ key prefix** and never flush the whole instance.

Use these lessons as the blueprint when that step is built.`, 4, ["redis-cache-with-fallback", "rl-redis-implementation"]),
        ],
      },
    ],
  },
];
