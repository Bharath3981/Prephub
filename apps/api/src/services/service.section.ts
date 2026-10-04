import type {
  CreateSectionRequest,
  UpdateSectionRequest,
} from "../dtos/dto.section.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as categoryRepo from "../repos/repo.category.js";
import * as sectionRepo from "../repos/repo.section.js";
import type { SectionEntity } from "../repos/repo.section.js";
import type { AuthContext } from "../types/type.auth.js";
import { changedFields } from "../utils/util.diff.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });

const snapshot = (s: SectionEntity) => ({
  categoryId: s.categoryId,
  name: s.name,
  slug: s.slug,
  description: s.description,
  kind: s.kind,
  status: s.status,
  order: s.order,
});

/** The parent must exist, otherwise a nested URL like /categories/{unknown}/sections is a 404. */
const assertCategoryExists = async (categoryId: string) => {
  if (!(await categoryRepo.findById(categoryId))) throw new NotFoundError("Category not found");
};

export const listByCategory = async (categoryId: string, status?: "DRAFT" | "PUBLISHED") => {
  await assertCategoryExists(categoryId);
  return sectionRepo.listByCategory(categoryId, status);
};

export const get = async (id: string): Promise<SectionEntity> => {
  const section = await sectionRepo.findById(id);
  if (!section) throw new NotFoundError("Section not found");
  return section;
};

export const create = async (
  categoryId: string,
  input: CreateSectionRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<SectionEntity> => {
  await assertCategoryExists(categoryId);
  const section = await sectionRepo.create({
    categoryId,
    name: input.name,
    slug: input.slug,
    description: input.description ?? null,
    kind: input.kind,
    status: input.status,
    order: await sectionRepo.nextOrder(categoryId),
  });

  await auditService.record({
    action: "section.created",
    actor: actorOf(auth),
    entityType: "Section",
    entityId: section.id,
    after: snapshot(section),
    context,
  });
  return section;
};

export const update = async (
  id: string,
  patch: UpdateSectionRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<SectionEntity> => {
  const current = await get(id);

  // Every entry stores a copy of its section's kind. Changing the section's kind while it has
  // entries would leave those copies wrong, so it is only allowed while the section is empty.
  if (patch.kind && patch.kind !== current.kind && current._count.entries > 0) {
    throw new ConflictError(
      `Cannot change the kind: the section has ${current._count.entries} entr${current._count.entries === 1 ? "y" : "ies"}. Move or delete them first.`,
    );
  }

  const updated = await sectionRepo.update(id, patch);

  const diff = changedFields(snapshot(current), snapshot(updated));
  if (Object.keys(diff.after).length > 0) {
    await auditService.record({
      action: "section.updated",
      actor: actorOf(auth),
      entityType: "Section",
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
): Promise<{ id: string; deletedEntries: number }> => {
  const section = await get(id);
  const entries = section._count.entries;

  if (entries > 0 && !options.cascade) {
    throw new ConflictError(
      `Section has ${entries} entr${entries === 1 ? "y" : "ies"}. Delete them first, or repeat with ?cascade=true to delete everything.`,
    );
  }

  await sectionRepo.remove(id);
  await auditService.record({
    action: "section.deleted",
    actor: actorOf(auth),
    entityType: "Section",
    entityId: id,
    before: { ...snapshot(section), deletedEntries: entries },
    context,
  });
  return { id, deletedEntries: entries };
};

export const reorder = async (
  categoryId: string,
  ids: string[],
  auth: AuthContext,
  context: RequestContext,
): Promise<void> => {
  await assertCategoryExists(categoryId);

  // Must be exactly this category's sections: none from another category, none missing.
  const [inCategory, total] = await Promise.all([
    sectionRepo.countInCategory(categoryId, ids),
    sectionRepo.countByCategory(categoryId),
  ]);
  if (inCategory !== ids.length) {
    throw new ValidationError("Validation failed", [
      { path: "body.ids", message: "contains an id that is not a section of this category" },
    ]);
  }
  if (ids.length !== total) {
    throw new ValidationError("Validation failed", [
      { path: "body.ids", message: "must list every section of the category exactly once" },
    ]);
  }

  await sectionRepo.reorder(ids);
  await auditService.record({
    action: "section.reordered",
    actor: actorOf(auth),
    entityType: "Category",
    entityId: categoryId,
    after: { ids },
    context,
  });
};
