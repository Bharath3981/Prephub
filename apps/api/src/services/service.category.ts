import { RESERVED_SLUGS } from "../config/reserved-slugs.js";
import type {
  CreateCategoryRequest,
  ListCategoriesRequest,
  UpdateCategoryRequest,
} from "../dtos/dto.category.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as categoryRepo from "../repos/repo.category.js";
import type { CategoryEntity } from "../repos/repo.category.js";
import type { AuthContext } from "../types/type.auth.js";
import { changedFields } from "../utils/util.diff.js";
import * as auditService from "./service.audit.js";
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

export const get = async (id: string): Promise<CategoryEntity> => {
  const category = await categoryRepo.findById(id);
  if (!category) throw new NotFoundError("Category not found");
  return category;
};

export const create = async (
  input: CreateCategoryRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<CategoryEntity> => {
  assertRules(input);
  const category = await categoryRepo.create({
    name: input.name,
    slug: input.slug,
    description: input.description ?? null,
    status: input.status,
    visibility: input.visibility,
    order: await categoryRepo.nextOrder(),
  });

  await auditService.record({
    action: "category.created",
    actor: actorOf(auth),
    entityType: "Category",
    entityId: category.id,
    after: snapshot(category),
    context,
  });
  return category;
};

export const update = async (
  id: string,
  patch: UpdateCategoryRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<CategoryEntity> => {
  const current = await get(id);
  // Rules are checked on the result of applying the patch, not on the patch alone.
  assertRules({
    slug: patch.slug,
    status: patch.status ?? current.status,
    visibility: patch.visibility ?? current.visibility,
  });

  const updated = await categoryRepo.update(id, patch);

  const diff = changedFields(snapshot(current), snapshot(updated));
  if (Object.keys(diff.after).length > 0) {
    await auditService.record({
      action: "category.updated",
      actor: actorOf(auth),
      entityType: "Category",
      entityId: id,
      before: diff.before,
      after: diff.after,
      context,
    });
  }
  return updated;
};

export const remove = async (
  id: string,
  options: { cascade: boolean },
  auth: AuthContext,
  context: RequestContext,
): Promise<{ id: string; deletedSections: number }> => {
  const category = await get(id);
  const sections = category._count.sections;

  // Deleting a category also deletes everything under it, so it needs an explicit yes.
  if (sections > 0 && !options.cascade) {
    throw new ConflictError(
      `Category has ${sections} section(s). Delete them first, or repeat with ?cascade=true to delete everything.`,
    );
  }

  await categoryRepo.remove(id);
  await auditService.record({
    action: "category.deleted",
    actor: actorOf(auth),
    entityType: "Category",
    entityId: id,
    before: { ...snapshot(category), deletedSections: sections },
    context,
  });
  return { id, deletedSections: sections };
};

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
