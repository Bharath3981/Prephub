---
name: prephub-api-module
description: Layout, file naming and layering for PrepHub API features (routes, controllers, services, repos, dtos, mappers, middlewares with prefixed file names). Use whenever creating or modifying backend code in apps/api.
---

# PrepHub API layout

The API is organised **by layer**. Each layer is one folder, and every file name starts
with the layer prefix.

```
apps/api/src/
  routes/        route.<name>.ts        (+ route.index.ts registers them all)
  controllers/   controller.<name>.ts
  services/      service.<name>.ts
  repos/         repo.<name>.ts
  dtos/          dto.<name>.ts          (see the prephub-dto skill)
  mappers/       mapper.<name>.ts
  middlewares/   middleware.<name>.ts
  adapters/      adapter.<name>.ts      queue and email behind interfaces (Strategy/Adapter)
  jobs/          job.<name>.ts          background job handlers (the worker side)
  errors/        error.<name>.ts        AppError and subclasses
  utils/         util.<name>.ts         small helpers (asyncHandler)
  types/         *.d.ts                 type augmentations
  openapi/       openapi.<name>.ts      Swagger docs for the feature's endpoints
  config/        env.ts, permissions.ts, reserved-slugs.ts
  app.ts  server.ts
```

A feature `category` therefore touches `route.category.ts`, `controller.category.ts`,
`service.category.ts`, `repo.category.ts`, `dto.category.ts`, `mapper.category.ts`.

## Layer rules

- **Route**: URL + middleware chain + controller. Order: request id -> rate limit -> auth
  -> `authorize(permission)` (Management only) -> `validate(schema)` -> controller.
- **Controller**: read validated input, call the service, map to a response DTO, return the
  envelope. No business logic, no Prisma.
- **Service**: business rules. Takes plain TypeScript input, throws typed `AppError`
  subclasses, emits domain events (`category.updated`) for audit, cache invalidation and
  revalidation. Use a transaction (Unit of Work) for multi-step writes.
- **Repo**: the only code that imports Prisma.
- **Dependency injection**: services receive their repo, controllers receive their service
  (plain constructor/factory functions) so tests can pass fakes. Singletons (Prisma client,
  Redis, logger) are created once.
- **Errors**: wrap async handlers so rejections reach the global error middleware; never
  `try/catch` just to send a response.
- Relative imports use a `.js` extension (ES modules, NodeNext).

## Management vs Delivery

- Management: auth + permission required, sees drafts, every write emits an audit event.
- Delivery: `GET` only, published content only, honors category visibility, cache-friendly.
- They share services and repos but use different controllers, routes and DTOs
  (`route.category.management.ts` / `route.category.delivery.ts`).

## Checklist for a new feature

- [ ] DTOs first (requests, responses)
- [ ] Repo, service, mapper
- [ ] Controller and route; register in `route.index.ts`
- [ ] Swagger: `openapi/openapi.<name>.ts` registers each endpoint (tag Public, Auth or Admin;
      security `cookieAuth` for protected ones; `commonErrors`, `authErrors`,
      `validationErrors`), imported in `openapi/openapi.index.ts`
- [ ] Permission names added to the permissions seed
- [ ] Domain events emitted for writes
- [ ] A test for the service (with a fake repo)
