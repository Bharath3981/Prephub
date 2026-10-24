import type {
  CreateSectionRequest,
  UpdateSectionRequest,
} from "../dtos/dto.section.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as categoryRepo from "../repos/repo.category.js";
import * as sectionRepo from "../repos/repo.section.js";
import type { SectionEntity } from "../repos/repo.section.js";
import { withTransaction } from "../repos/repo.transaction.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
import * as auditService from "./service.audit.js";
import { withAudit } from "./service.audit.js";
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
const assertCategoryExists = async (categoryId: string, db?: Db) => {
  if (!(await categoryRepo.findById(categoryId, db))) throw new NotFoundError("Category not found");
};

export const listByCategory = async (categoryId: string, status?: "DRAFT" | "PUBLISHED") => {
  await assertCategoryExists(categoryId);
  return sectionRepo.listByCategory(categoryId, status);
};

export const get = async (id: string, db?: Db): Promise<SectionEntity> => {
  const section = await sectionRepo.findById(id, db);
  if (!section) throw new NotFoundError("Section not found");
  return section;
};

// create, update and remove: plain business logic that takes a database client first.
// `withAudit` adds the audit record, and `withTransaction` makes the change and its audit
// record one transaction (both are saved, or neither).

const createSection = async (
  db: Db,
  categoryId: string,
  input: CreateSectionRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<SectionEntity> => {
  await assertCategoryExists(categoryId, db);
  return sectionRepo.create(
    {
      categoryId,
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      kind: input.kind,
      status: input.status,
      order: await sectionRepo.nextOrder(categoryId, db),
    },
    db,
  );
};

export const create = withTransaction(
  withAudit(createSection, {
    action: "section.created",
    entityType: "Section",
    entityId: (_args, section) => section.id,
    after: (_args, section) => snapshot(section),
  }),
);

const updateSection = async (
  db: Db,
  id: string,
  patch: UpdateSectionRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<SectionEntity> => {
  const current = await get(id, db);

  // Every entry stores a copy of its section's kind. Changing the section's kind while it has
  // entries would leave those copies wrong, so it is only allowed while the section is empty.
  if (patch.kind && patch.kind !== current.kind && current._count.entries > 0) {
    throw new ConflictError(
      `Cannot change the kind: the section has ${current._count.entries} entr${current._count.entries === 1 ? "y" : "ies"}. Move or delete them first.`,
    );
  }

  return sectionRepo.update(id, patch, db);
};

export const update = withTransaction(
  withAudit(updateSection, {
    action: "section.updated",
    entityType: "Section",
    entityId: ([id]) => id,
    after: ([, patch]) => patch, // what the user asked to change
  }),
);

const removeSection = async (
  db: Db,
  id: string,
  options: { cascade: boolean },
  _auth: AuthContext,
  _context: RequestContext,
): Promise<{ id: string; deletedEntries: number }> => {
  const section = await get(id, db);
  const entries = section._count.entries;

  if (entries > 0 && !options.cascade) {
    throw new ConflictError(
      `Section has ${entries} entr${entries === 1 ? "y" : "ies"}. Delete them first, or repeat with ?cascade=true to delete everything.`,
    );
  }

  await sectionRepo.remove(id, db);
  return { id, deletedEntries: entries };
};

export const remove = withTransaction(
  withAudit(removeSection, {
    action: "section.deleted",
    entityType: "Section",
    entityId: ([id]) => id,
    // The one extra read: the row is gone after the delete, so keep its values first.
    before: async (db, [id]) => {
      const section = await sectionRepo.findById(id, db);
      return section ? { ...snapshot(section), deletedEntries: section._count.entries } : undefined;
    },
  }),
);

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
