# PrepHub

Interview-prep knowledge hub, built step by step as a learning project.
This page links to every document in the `docs/` folder.

## Project documents

- [Design](DESIGN.md): content model, APIs and decisions
- [API catalogue](API.md): endpoint list
- [Login, session and token flow](AUTH-FLOW.md)
- [RBAC: the complete picture](RBAC-FLOW.md)
- [Progress](PROGRESS.md): what is done and what is left

## OAuth 2.0 and OIDC flow

- [OAuth 2.0 login with OIDC: detailed sequence](oauth-flow/oauth-with-oidc/oauth-with-oidc-sequence.md)
- [OAuth 2.0 login without OIDC: detailed sequence](oauth-flow/oauth-without-oidc/oauth-without-oidc-sequence.md)
- [Phase 1: the person clicks "Log in"](oauth-flow/phase-1/phase-1-start-login.md)
- [Phase 2: the authorization server checks the request](oauth-flow/phase-2/phase-2-authorize-request.md)
- [Phase 3: sign in and consent](oauth-flow/phase-3/phase-3-sign-in-and-consent.md)

## Interview preparation

- [Full stack interview preparation plan](INTERVIEW-PLAN.md)
- [Interview plan built from the current resume](RESUME-INTERVIEW-PLAN.md)
- [Job description gap list](JOB-GAPS.md)
- [Interview prep: CITY HOME (Lead Ecommerce Engineer)](CITYHOME-INTERVIEW-PREP.md)
- [LinkedIn interview reports](LINKEDIN-INTERVIEW-REPORTS.md)
- [Interview questions collected while building PrepHub](interview-questions.md)
- [Plan: add the PDF's 83 questions to PrepHub](PDF-QUESTIONS-PLAN.md)

### Question lists and trackers

- [JavaScript interview questions](JS-INTERVIEW-QUESTIONS.md)
- [React interview questions](REACT-INTERVIEW-QUESTIONS.md)
- [Node.js interview questions](NODE-INTERVIEW-QUESTIONS.md)
- [AWS interview questions](AWS-INTERVIEW-QUESTIONS.md)
- [AWS Docker commands](AWS-DOCKER-COMMANDS.md): build, tag and push the API, migrate and web images to ECR
- [AWS CI/CD](AWS-CICD.md): GitHub Actions deploys the API and web to ECS on every push to main (OIDC, no AWS keys)
- [Next.js interview question checklist](NEXTJS-INTERVIEW-LIST.md)

## Next.js

- [The Next.js app, step by step](NEXTJS-GUIDE.md)
- [Next.js curriculum](NEXTJS-CURRICULUM.md)
- [Case study: memory growth with `cacheComponents`](NEXTJS-MEMORY-LEAK-CASE.md)

## PostgreSQL

- [PostgreSQL learning plan (from scratch)](POSTGRESQL-LEARNING-PLAN.md)
- [PostgreSQL with real-time data: the ShopHub roadmap](POSTGRESQL-ECOMMERCE-ROADMAP.md)
- [PostgreSQL master plan for a full-stack developer](postgres-shophub/POSTGRESQL-MASTER-PLAN.md)

### ShopHub phases

- [Phase 0: Setup and `psql`](postgres-shophub/phase-0/README.md)
- [Phase 1: Tables, types, keys, constraints](postgres-shophub/phase-1/README.md)
- [Phase 2: CRUD](postgres-shophub/phase-2/README.md)
- [Phase 3: Querying essentials](postgres-shophub/phase-3/README.md)
- [Phase 4: Aggregation and grouping](postgres-shophub/phase-4/README.md)
- [Phase 5: Joins and subqueries](postgres-shophub/phase-5/README.md)
- [Phase 6: CTEs and window functions](postgres-shophub/phase-6/README.md)
- [Phase 7: Database design](postgres-shophub/phase-7/README.md)
- [Phase 8: Indexes and query performance](postgres-shophub/phase-8/README.md)
- [Phase 9: Transactions and concurrency](postgres-shophub/phase-9/README.md)
- [Phase 10: Search, JSONB, views and triggers](postgres-shophub/phase-10/README.md)
- [Phase 11: Security, operations and scaling concepts](postgres-shophub/phase-11/README.md)
- [Phase 12: Application integration and capstone](postgres-shophub/phase-12/README.md)
