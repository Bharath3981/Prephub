# libuv thread pool

Interview question: **How does non-blocking I/O work? libuv and the thread pool** (`docs/NODE-INTERVIEW-QUESTIONS.md`, #8).
Run from `apps/NodeExamples` (timings vary by machine; compare the pattern, not the numbers).

| Script | File | Shows |
|---|---|---|
| `yarn thread-pool:1` | `01-pool-of-four.js` | 8 pbkdf2 jobs, pool of 4: two groups of four finish times |
| `yarn thread-pool:1:size8` | same file, `UV_THREADPOOL_SIZE=8` | all 8 run together: one group |
| `yarn thread-pool:2` | `02-fs-waits-network-does-not.js` | pool full of crypto: `fs.readFile` waits, an HTTP request does not |
| `yarn thread-pool:3` | `03-async-vs-sync.js` | async crypto leaves the main thread free; `pbkdf2Sync` blocks it |

## Notes

- The pool has **4 threads** by default. `UV_THREADPOOL_SIZE` (up to 1024) must be set **before** the pool is first used, so set it in the environment, not in code.
- The pool serves: `fs`, `dns.lookup`, `crypto` (pbkdf2, scrypt, randomBytes), `zlib`. **Not** network sockets (the OS does that with epoll/kqueue).
- Trap found while building example 2: `http.get({ port })` connects to `localhost`, and a host name goes through `dns.lookup`, which uses the pool. The request then waited like the file read. Using `127.0.0.1` skips DNS.
- More threads than CPU cores does not make CPU work faster (see 01 with size 8: each job takes longer).

## Interview questions

1. How many threads does the pool have, and how do you change it?
2. Name what uses the pool and what does not.
3. 100 users hash passwords at the same moment. What happens, and what do you do?
4. Why did the HTTP request in example 2 finish fast, and why did it not when we used `localhost`?
5. Thread pool vs `worker_threads`: when each?
