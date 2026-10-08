# Job description gap list

What to learn or add to the resume, compared with real job descriptions. Tick items off as they become true
(built in PrepHub and answerable in an interview). Only claim on the resume what you can explain.

## Virtusa: Next.js / React developer (6+ years), checked 2026-10-08

Resume baseline: Next.js 3 yrs, React 5, Node.js 2, AWS 1, AI-driven development 1, Oracle JET 7; 12+ years total.
Already covered: Next.js, React, Node.js, REST, Zustand, PostgreSQL + Prisma, AWS (S3, ECS, SQS, CodePipeline), Docker,
CI/CD (generic), reusable components, AI-assisted development.

Watch-out: the JD says "deep expertise" in Next.js; the resume shows 3 years, so expect depth questions.

| # | Done | JD item | State now | What to do |
|---|---|---|---|---|
| 1 | [ ] | Next.js depth: Server Components, Route Handlers, middleware (proxy), SSR/SSG/ISR/streaming/caching | Resume says only "Next.js" | Finish the curriculum (lesson 3 onward), then add the terms to the resume |
| 2 | [ ] | Testing: Jest/Vitest, React Testing Library, Playwright/Cypress | Not on resume, not in PrepHub | Add Vitest + RTL tests and one Playwright E2E to PrepHub (biggest gap) |
| 3 | [ ] | State management: TanStack Query, Redux Toolkit, Context | Only Zustand listed | Add TanStack Query (already in PrepHub admin) to the resume; small Redux Toolkit practice project |
| 4 | [ ] | Authentication and secure sessions | Not on resume | List PrepHub's JWT in httpOnly cookies, refresh rotation, RBAC |
| 5 | [ ] | React depth: Suspense, performance (memo, transitions, profiling) | Not stated | Revise; prepare examples |
| 6 | [ ] | Deployment: Vercel, S3/CloudFront, containers | AWS and Docker only | Deploy PrepHub web to Vercel; learn CloudFront caching |
| 7 | [ ] | GitHub Actions / Azure DevOps | "CI/CD pipelines" only | Name the tool used; add a GitHub Actions workflow (typecheck, test, build) |
| 8 | [ ] | Component library design | Not stated | Present PrepHub `components/ui` + Tailwind tokens; Storybook basics |
| 9 | [ ] | Database fundamentals and performance | Prisma and SQL only | Indexes, N+1, query plans; use the GIN tsvector search as the example |
| 10 | [ ] | Other backends: .NET, Supabase, serverless | Absent | Know Supabase and AWS Lambda and how Next.js calls them; do not claim .NET |
| 11 | [ ] | Soft skills: architecture decisions, mentoring, stakeholders | Absent | Add real leadership/mentoring bullets |

Suggested order: curriculum (1, 5, part of 4) -> tests + GitHub Actions in PrepHub (2, 7) -> Vercel deploy (6) -> resume
update (3, 4, 2, 6, 11).

Details form answer: Exp 12+ years total; Next.js 3, React 5, Node.js 2.
