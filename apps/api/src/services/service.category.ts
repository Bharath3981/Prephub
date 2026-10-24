import { RESERVED_SLUGS } from "../config/reserved-slugs.js";
import type {
  CreateCategoryRequest,
  ListCategoriesRequest,
  UpdateCategoryRequest,
} from "../dtos/dto.category.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as categoryRepo from "../repos/repo.category.js";
import type { CategoryEntity } from "../repos/repo.category.js";
import { withTransaction } from "../repos/repo.transaction.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
import * as auditService from "./service.audit.js";
import { withAudit } from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });

const validationIssue = (path: string, message: string) =>
  new ValidationError("Validation failed", [{ path, message }]);

/** Business rules that need more than one field, so Zod alone cannot express them. */
const assertRules = (values: { slug?: string; status: string; visibility: string }) => {
  if (values.slug && RESERVED_SLUGS.has(values.slug)) {
    throw validationIssue("body.slug", `"${values.slug}" is reserved and cannot be used`);
  }
  if (values.status === "PUBLISHED" && values.visibility === "DRAFT") {
    throw validationIssue("body.visibility", "a published category needs a visibility other than DRAFT");
  }
};

/** The fields we keep in the audit log (never whole rows with timestamps). */
const snapshot = (c: CategoryEntity) => ({
  name: c.name,
  slug: c.slug,
  description: c.description,
  status: c.status,
  visibility: c.visibility,
  order: c.order,
});

export const list = (query: ListCategoriesRequest["query"]) => categoryRepo.list(query);

export const get = async (id: string, db?: Db): Promise<CategoryEntity> => {
  const category = await categoryRepo.findById(id, db);
  if (!category) throw new NotFoundError("Category not found");
  return category;
};

// create, update and remove: each is plain business logic that takes a database client first.
// `withAudit` adds the audit record, and `withTransaction` makes the change and its audit
// record one transaction (both are saved, or neither).

const createCategory = async (
  db: Db,
  input: CreateCategoryRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<CategoryEntity> => {
  assertRules(input);
  return categoryRepo.create(
    {
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      status: input.status,
      visibility: input.visibility,
      order: await categoryRepo.nextOrder(db),
    },
    db,
  );
};

export const create = withTransaction(
  withAudit(createCategory, {
    action: "category.created",
    entityType: "Category",
    entityId: (_args, category) => category.id,
    after: (_args, category) => snapshot(category),
  }),
);

const updateCategory = async (
  db: Db,
  id: string,
  patch: UpdateCategoryRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<CategoryEntity> => {
  const current = await get(id, db);
  // Rules are checked on the result of applying the patch, not on the patch alone.
  assertRules({
    slug: patch.slug,
    status: patch.status ?? current.status,
    visibility: patch.visibility ?? current.visibility,
  });
  return categoryRepo.update(id, patch, db);
};

export const update = withTransaction(
  withAudit(updateCategory, {
    action: "category.updated",
    entityType: "Category",
    entityId: ([id]) => id,
    after: ([, patch]) => patch, // what the user asked to change
  }),
);

const removeCategory = async (
  db: Db,
  id: string,
  options: { cascade: boolean },
  _auth: AuthContext,
  _context: RequestContext,
): Promise<{ id: string; deletedSections: number }> => {
  const category = await get(id, db);
  const sections = category._count.sections;

  // Deleting a category also deletes everything under it, so it needs an explicit yes.
  if (sections > 0 && !options.cascade) {
    throw new ConflictError(
      `Category has ${sections} section(s). Delete them first, or repeat with ?cascade=true to delete everything.`,
    );
  }

  await categoryRepo.remove(id, db);
  return { id, deletedSections: sections };
};

export const remove = withTransaction(
  withAudit(removeCategory, {
    action: "category.deleted",
    entityType: "Category",
    entityId: ([id]) => id,
    // The one extra read: the row is gone after the delete, so keep its values first.
    before: async (db, [id]) => {
      const category = await categoryRepo.findById(id, db);
      return category ? { ...snapshot(category), deletedSections: category._count.sections } : undefined;
    },
  }),
);

export const reorder = async (
  ids: string[],
  auth: AuthContext,
  context: RequestContext,
): Promise<void> => {
  // The list must be the complete set of categories, otherwise positions would collide.
  const [existing, total] = await Promise.all([categoryRepo.countByIds(ids), categoryRepo.countAll()]);
  if (existing !== ids.length) throw validationIssue("body.ids", "contains an unknown category id");
  if (ids.length !== total) throw validationIssue("body.ids", "must list every category exactly once");

  await categoryRepo.reorder(ids);
  await auditService.record({
    action: "category.reordered",
    actor: actorOf(auth),
    entityType: "Category",
    after: { ids },
    context,
  });
};
