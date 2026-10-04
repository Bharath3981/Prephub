---
name: prephub-dto
description: Conventions for DTOs, request types and response types in the PrepHub API (Zod schemas in src/dtos, files named dto.<name>.ts). Use whenever adding or changing an endpoint's input or output.
---

# PrepHub DTOs (requests and responses)

DTOs live in `apps/api/src/dtos/` and every file is named `dto.<name>.ts`. There is no
shared package with the web app; the web app keeps its own copies of the response types.

## Rules

1. **Zod schema is the source of truth.** Derive the type with `z.infer`.
   ```ts
   export const CreateCategoryRequestSchema = z.object({
     body: z.object({ name: z.string().min(1), slug: z.string().regex(/^[a-z0-9-]+$/) }),
     params: z.object({}).default({}),
     query: z.object({}).default({}),
   });
   export type CreateCategoryRequest = z.infer<typeof CreateCategoryRequestSchema>;
   ```
2. **Split requests** into `params`, `query` and `body`; validate each.
3. **One file per entity**: `dto.category.ts`. When Management and Delivery differ, use
   `dto.category.management.ts` and `dto.category.delivery.ts`.
4. **Responses are Zod schemas as well** (`HealthResponseSchema` plus
   `type HealthResponse = z.infer<...>`), because Swagger is generated from them. Wrap with
   `successEnvelope(schema)` for the docs. Add `.describe("...")` to fields worth explaining.
5. **Type naming**: `<Action><Entity>Request`, `<Entity>Response`, `<Entity>ListResponse`;
   `<Entity>Entity` for the repository layer.
6. **Envelope** (from `dto.common.ts`): success `{ success: true, data, meta? }`, error
   `{ success: false, error: { code, message, details?, requestId } }`. Pagination types
   and the query schema are in `dto.pagination.ts`.
7. **Mappers**: `mappers/mapper.category.ts` exports `toCategoryResponse(entity)`.
   Controllers never return a Prisma entity or spread DB rows into a response (leaks
   password hashes, draft state, internal ids).
8. **Validation** is done by `validate(schema)` middleware; handlers receive parsed, typed
   input.
9. **Never use `any`**. Use `unknown` and narrow, or a generic.

## Checklist when adding an endpoint

- [ ] Request schema(s) + inferred type(s) in `dtos/dto.<entity>.ts`
- [ ] Response type(s) (management and/or delivery variant)
- [ ] Mapper in `mappers/`
- [ ] Registered in Swagger (`openapi/openapi.<entity>.ts`)
- [ ] Controller returns the envelope; route uses `validate(schema)`
