# Plan: add the PDF's 83 questions to PrepHub

Source: "React Full Stack Developer Interview Questions & Answers" (28 pages, 83 questions, October 2026), from LinkedIn.
It targets 2 to 3 years of experience; your target is senior (6+ years), so every answer is raised to senior depth.
**Status: done (2026-10-09).** Scope as agreed: the Python and AI section (Q43, Q57 to Q62) and the HR section with the cheat
sheets and tips (Q77 to Q83) were left out; the Next.js overlap (Q28) links to the Next.js topic. **68 of the 83 questions** were
written, as deep entries, plus 4 TypeScript extras. Result: React 18, JavaScript 10, TypeScript 9, Node.js 6, Databases 7,
Project and Scenario 6, Coding Round 8, and additions in JWT (2), REST (1), Docker, Git and CI/CD (3), AWS (1) and Redis (1).
The 128 replaced JavaScript, React and Node.js questions are archived in `apps/api/prisma/archive/removed-questions-2026-10.json`
(`seed-content/retired.ts` lists their slugs; the seed now deletes retired entries). Code was run, SQL executed on PostgreSQL,
Redis and git tested for real, and two React machine-coding demos were built (`/examples/react`).

## 1. How the PDF will be used
- **As a question list and topic map, not as text.** Every answer is rewritten in PrepHub's own words and format (two-sentence interview answer first, then what / why / where / how, a real-time example, common mistakes, follow-ups). The PDF's wording and code are not copied.
- **Every claim is verified.** JavaScript, Node and TypeScript snippets are run; SQL is run on a throwaway Postgres schema; React claims are checked against react.dev. The PDF says it covers React 18 (we are on React 19.3), so version-specific answers are updated.
- **Senior depth.** The PDF is aimed at 2 to 3 years. Each entry gets senior follow-ups (trade-offs, failure modes, scale) and, where it fits, a PrepHub or resume example.
- **No invented facts about you.** Project, HR and behavioural answers use only what is in your resume and PrepHub; numbers and company stories are supplied by you.

## 2. Section map (what goes where)

| PDF section | Qs | Target in PrepHub | What happens |
|---|---|---|---|
| 1. JavaScript Fundamentals | 10 | **JavaScript** (existing topic) | **Replace** the 11 existing questions with these 10 (the deep closure answer is kept and merged) |
| 2. React Core and Hooks | 19 | **React** (existing topic) | **Replace** the 56 existing questions with these 19 (the Next.js overlap, Q28, links to the Next.js topic instead of being copied) |
| 3. TypeScript | 5 | **TypeScript** (NEW topic) | New topic with these 5, plus senior extras |
| 4. Node.js, Express and APIs | 10 | **Node.js**, plus REST and JWT | **Replace** the 61 existing Node questions with 6 Node ones; REST and JWT items are added to their own topics; FastAPI goes to AI and Python |
| 5. Databases | 8 | **Databases** (NEW topic: SQL and MongoDB); Redis item to **Caching and Redis** | New topic with 7; 1 added to the Redis topic |
| 6. Docker, Git, CI/CD, AWS | 4 | **Docker** (add Docker, Git, CI/CD), **AWS** (add 1) | Added to the existing topics |
| 7. Python and AI basics | 6 | **AI and Python** (NEW topic) | New topic (default: include; see decisions) |
| 8. Project and scenario | 6 | **Project and Scenario Questions** (NEW topic) | New topic, personalised with PrepHub and your resume |
| 9. Coding round and machine coding | 8 | **Coding Round and Machine Coding** (NEW topic) | New topic with tested solutions; machine-coding items also become runnable demos in the Examples area |
| 10. HR and behavioural | 7 | **Interview Tips and HR** (NEW topic) | New topic (default: include; see decisions) |
| 11. Cheat sheets and tips | tables | **Interview Tips and HR** | Rewritten as short reference entries (hooks table, what each company type tests, interview-day checklist) |

Expected result: about 85 entries, in 6 new topics and 8 existing ones.

## 3. The 83 questions, one by one

Action key: **R** = replaces an existing question, **N** = new entry, **M** = merge into an existing entry, **L** = link to existing content instead of copying.

| Q | Question (short) | Target topic | Action |
|---|---|---|---|
| 1 | Closure, where to use | JavaScript | M (keep the deep entry, add the cart example) |
| 2 | var / let / const, hoisting, TDZ | JavaScript | R |
| 3 | == vs ===, falsy values | JavaScript | R |
| 4 | Event loop and output | JavaScript | R |
| 5 | Promise vs async/await, all / allSettled / race | JavaScript | R |
| 6 | this, call / apply / bind, arrow functions | JavaScript | R |
| 7 | Debounce vs throttle, implement | JavaScript | R |
| 8 | Shallow vs deep copy | JavaScript | N |
| 9 | map / filter / reduce | JavaScript | N |
| 10 | Bubbling, capturing, delegation | JavaScript | N |
| 11 | Virtual DOM and reconciliation | React | R |
| 12 | Props vs state, lifting state | React | R |
| 13 | Keys in lists | React | R |
| 14 | Rules of hooks | React | R |
| 15 | useEffect: dependencies, cleanup, mistakes | React | R |
| 16 | setState async, functional update | React | R |
| 17 | useMemo / useCallback / React.memo, when not to | React | R |
| 18 | useRef | React | R |
| 19 | Context vs Redux vs Zustand vs React Query | React | R |
| 20 | useReducer, cart reducer | React | R |
| 21 | Controlled vs uncontrolled, forms | React | R |
| 22 | Custom hook, useDebounce | React | R |
| 23 | Optimise React performance | React | R |
| 24 | Error boundaries | React | R |
| 25 | What is new in React 18 (updated to React 19) | React | R |
| 26 | Protected routes, role-based access | React | N |
| 27 | Expired access token, axios interceptor | React | N |
| 28 | CSR vs SSR vs SSG vs ISR, why Next.js | React | L (Next.js topic) |
| 29 | Class lifecycle to hooks, useEffect vs useLayoutEffect | React | R |
| 30 | interface vs type | TypeScript | N |
| 31 | any vs unknown vs never | TypeScript | N |
| 32 | Generics, API example | TypeScript | N |
| 33 | Utility types | TypeScript | N |
| 34 | Typing props, state, events, refs in React | TypeScript | N |
| 35 | How Node handles many requests on one thread | Node.js | R |
| 36 | Express middleware, auth and error | Node.js | R |
| 37 | JWT authentication end to end, token storage | JWT | M (existing 7 stay; add senior depth) |
| 38 | REST design, methods, status codes, idempotency | REST APIs | M |
| 39 | Errors in async Express routes | Node.js | R |
| 40 | Secure a Node/Express API | Node.js | R |
| 41 | Pagination, offset vs cursor | Node.js | R (the REST topic already has one; link) |
| 42 | Authentication vs authorization, RBAC | JWT | M (existing entry exists) |
| 43 | FastAPI vs Express | AI and Python | N |
| 44 | WebSockets vs polling vs SSE | Node.js | R |
| 45 | SQL vs NoSQL | Databases | N |
| 46 | Joins with an e-commerce example | Databases | N |
| 47 | Indexes, when they hurt | Databases | N |
| 48 | ACID, order transaction | Databases | N |
| 49 | Common SQL coding questions | Databases | N |
| 50 | N+1 query problem | Databases | N |
| 51 | MongoDB embed vs reference, aggregation | Databases | N |
| 52 | Redis caching, cache-aside | Caching and Redis | M |
| 53 | Docker image vs container, Dockerfile and compose | Docker | M |
| 54 | Git merge vs rebase, conflicts | Docker (Git and CI/CD) | N |
| 55 | CI/CD for a MERN app | Docker (Git and CI/CD) | N |
| 56 | AWS services a full stack developer should know | AWS | M |
| 57 | Integrating an LLM into an application | AI and Python | N |
| 58 | Prompt engineering basics | AI and Python | N |
| 59 | Flow of a real-time AI voice interview | AI and Python | N |
| 60 | Python basics for full stack plus AI roles | AI and Python | N |
| 61 | RAG | AI and Python | N |
| 62 | Candidate privacy in proctoring systems | AI and Python | N |
| 63 | Walk me through your project | Project and Scenario | N (personalised) |
| 64 | Defending numbers like "30% faster" | Project and Scenario | N |
| 65 | Checkout flow, duplicate orders, overselling | Project and Scenario | N |
| 66 | The application is slow: find the cause | Project and Scenario | N |
| 67 | Scale to 10 times traffic | Project and Scenario | N |
| 68 | Detect tab switching and proctoring violations | Project and Scenario | N |
| 69 | Two Sum | Coding Round | N |
| 70 | Palindrome, reverse string, duplicates, frequency | Coding Round | N |
| 71 | Flatten a nested array | Coding Round | N |
| 72 | Group anagrams | Coding Round | N |
| 73 | Promise.all polyfill | Coding Round | N |
| 74 | Machine coding: debounced autocomplete | Coding Round (and an Examples demo) | N |
| 75 | Machine coding: infinite scroll | Coding Round (and an Examples demo) | N |
| 76 | Output-based quick-fire questions | Coding Round | N |
| 77 | Tell me about yourself | Interview Tips and HR | N (personalised) |
| 78 | Why leave / why join us | Interview Tips and HR | N |
| 79 | Strengths and weaknesses | Interview Tips and HR | N |
| 80 | Tight deadline or production bug story | Interview Tips and HR | N (your real story) |
| 81 | Disagreement with a teammate or reviewer | Interview Tips and HR | N (your real story) |
| 82 | Expected salary, notice period | Interview Tips and HR | N |
| 83 | Questions to ask the interviewer | Interview Tips and HR | N |

## 4. What is removed, and how it is made safe
- **Removed:** the interview-question sections of three topics: **JavaScript (11), React (56), Node.js (61) = 128 entries**. Concepts, examples and every other topic stay.
- **Where they live:** `apps/api/prisma/seed-demo.ts` (JavaScript questions), `seed-content/frontend.ts`, `react-questions.ts`, `node-questions.ts`, `backend.ts`.
- **Before deleting anything:**
  1. **You commit the current work** (a lot is uncommitted). Then the removal can be undone with git.
  2. I also save the removed entries to an archive file (`apps/api/prisma/archive/removed-questions.json`) so any one can be restored.
- **Links:** concept lessons and other entries point to the old question slugs (`related`). I will find every reference and either keep the slug on the replacement or update the link, so no page has a broken "Related" link. Slugs of replaced questions are reused where the topic is the same.
- **Net effect:** these three topics go from 128 questions to about 36 focused ones. You asked for this; the archive keeps the rest.

## 5. New topics to create
Each is a topic card on the home page and in the Topics menu, with an Interview Questions section (and Concepts later if wanted).

| Topic | Slug | Description |
|---|---|---|
| TypeScript | `typescript` | Types, generics and utility types for React and Node code |
| Databases | `databases` | SQL, indexes, transactions and MongoDB, with e-commerce examples |
| AI and Python | `ai-python` | LLMs in applications, prompts, RAG and Python for full stack roles |
| Project and Scenario Questions | `project-scenarios` | Project walk-throughs, debugging, scaling and design scenarios |
| Coding Round and Machine Coding | `coding-round` | Data structure problems, polyfills and React machine coding with tested solutions |
| Interview Tips and HR | `interview-tips` | HR and behavioural answers, cheat sheets and an interview-day checklist |

Code work for new topics: a seed file each, the topic list and order (`mergeCatalog`, topic tags), the home-page cards, and a check that the slugs do not clash with reserved routes.

## 6. How each entry is written
1. **Interview answer** (two sentences you can say out loud), then **Detailed explanation**: what, why, where, how, a real-time example, common mistakes, follow-ups (with senior trade-offs).
2. **Code is tested**, not pasted: JavaScript and TypeScript are run or compiled; SQL is executed on a throwaway schema; the output shown is the real output.
3. **Your own words** are added later, as we do now (you explain, I correct, the paragraph is added).
4. Machine-coding and polyfill questions also get a **runnable demo** in the Examples area where it helps (React section opens there).

## 7. Order of work (matches your 4 hours a day schedule)
You are on Next.js in weeks 1 and 2, then React, so React comes first.

| Batch | Content | Entries | Used in week |
|---|---|---|---|
| 1 | React: replace 56 with Q11 to Q27 and Q29 | 18 | 3 |
| 2 | JavaScript: replace 11 with Q1 to Q10 | 10 | 4 and 5 |
| 3 | TypeScript topic (new) | 5 + extras | 5 |
| 4 | Node.js (replace 61), plus REST and JWT additions | 6 + 3 | 6 |
| 5 | Databases (new), plus the Redis addition | 7 + 1 | 7 |
| 6 | Docker, Git, CI/CD, AWS additions | 4 | 7 |
| 7 | AI and Python (new) | 6 | 7 |
| 8 | Project and scenario (new) | 6 | 8 |
| 9 | Coding round and machine coding (new), plus demos | 8 | 8 |
| 10 | Interview tips and HR (new), plus the cheat sheets | 7 + 3 | 8 |

Each batch ends with: type-check, seed and export, page checks, README and PROGRESS counts, and the content-status table in `INTERVIEW-PLAN.md`.

## 8. Decisions, with the defaults I will use unless you say otherwise
1. **Python and AI section (6 questions):** include as a new "AI and Python" topic. (Your resume lists AI-driven development, and the plan has an AI week.)
2. **HR section (7 questions):** include in "Interview Tips and HR", written from your real profile.
3. **Overlaps with existing topics (Next.js, JWT, REST, Redis):** merge into the existing entry or link to it, not a second copy.
4. **Remove everything old in JavaScript, React, Node.js as you asked,** except the deep closure answer, which matches Q1 and is merged.
5. **Archive before removing,** and you commit first.

## 9. Risks
- **Less coverage in three topics** (128 down to about 36). Mitigation: the archive, and later batches can add senior-level extras.
- **Broken Related links** after removal. Mitigation: a reference scan before deleting.
- **Third-party content.** Mitigation: used as a list only; all text is new.
- **Accuracy of the PDF.** It targets React 18 and a junior level; entries are verified and updated to React 19.
- **Personal answers need your input** (project numbers, stories, salary, notice period). I will ask for those and never invent them.

## 10. Definition of done
- The 128 old questions are gone from JavaScript, React and Node.js, and the archive file exists.
- Six new topics exist and show on the home page and Topics menu.
- All 83 PDF questions are covered or deliberately linked (the table above is ticked), each in the PrepHub format with tested code.
- No broken Related links; type-check, seed and export pass; counts updated in README, PROGRESS and the content-status table.
