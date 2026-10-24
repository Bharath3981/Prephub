import type { ListTagsRequest } from "../dtos/dto.tag.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as tagRepo from "../repos/repo.tag.js";
import type { TagEntity } from "../repos/repo.tag.js";
import { withTransaction } from "../repos/repo.transaction.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
import { slugify } from "../utils/util.slugify.js";
import * as auditService from "./service.audit.js";
import { withAudit } from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });

/** The slug is always derived from the name, so the two can never disagree. */
const slugFor = (name: string, path: string): string => {
  const slug = slugify(name);
  if (!slug) {
    throw new ValidationError("Validation failed", [{ path, message: `"${name}" cannot be turned into a tag` }]);
  }
  return slug;
};

export const list = (query: ListTagsRequest["query"]) => tagRepo.list(query);

export const get = async (id: string, db?: Db): Promise<TagEntity> => {
  const tag = await tagRepo.findById(id, db);
  if (!tag) throw new NotFoundError("Tag not found");
  return tag;
};

// create, rename and remove: plain business logic that takes a database client first.
// `withAudit` adds the audit record, and `withTransaction` makes the change and its audit
// record one transaction (both are saved, or neither).

const createTag = async (db: Db, name: string, _auth: AuthContext, _context: RequestContext): Promise<TagEntity> =>
  tagRepo.create(name, slugFor(name, "body.name"), db);

export const create = withTransaction(
  withAudit(createTag, {
    action: "tag.created",
    entityType: "Tag",
    entityId: (_args, tag) => tag.id,
    after: (_args, tag) => ({ name: tag.name, slug: tag.slug }),
  }),
);

const renameTag = async (
  db: Db,
  id: string,
  name: string,
  _auth: AuthContext,
  _context: RequestContext,
): Promise<TagEntity> => {
  const current = await get(id, db);
  const slug = slugFor(name, "body.name");
  if (name === current.name && slug === current.slug) return current; // nothing to do
  return tagRepo.rename(id, name, slug, db);
};

export const rename = withTransaction(
  withAudit(renameTag, {
    action: "tag.renamed",
    entityType: "Tag",
    entityId: ([id]) => id,
    after: ([, name]) => ({ name }), // the new name the user asked for
  }),
);

const removeTag = async (
  db: Db,
  id: string,
  options: { force: boolean },
  _auth: AuthContext,
  _context: RequestContext,
): Promise<{ id: string; detachedFromEntries: number }> => {
  const tag = await get(id, db);
  const used = tag._count.entries;

  if (used > 0 && !options.force) {
    throw new ConflictError(
      `Tag is used by ${used} entr${used === 1 ? "y" : "ies"}. Merge it into another tag, or repeat with ?force=true to remove it from them.`,
    );
  }

  await tagRepo.remove(id, db);
  return { id, detachedFromEntries: used };
};

export const remove = withTransaction(
  withAudit(removeTag, {
    action: "tag.deleted",
    entityType: "Tag",
    entityId: ([id]) => id,
    // The one extra read: the row is gone after the delete, so keep its values first.
    before: async (db, [id]) => {
      const tag = await tagRepo.findById(id, db);
      return tag ? { name: tag.name, slug: tag.slug, detachedFromEntries: tag._count.entries } : undefined;
    },
  }),
);

export const merge = async (
  sourceId: string,
  targetId: string,
  auth: AuthContext,
  context: RequestContext,
): Promise<{ tag: TagEntity; movedEntries: number }> => {
  if (sourceId === targetId) {
    throw new ValidationError("Validation failed", [{ path: "body.intoId", message: "cannot merge a tag into itself" }]);
  }
  const [source, target] = await Promise.all([get(sourceId), get(targetId)]);

  const moved = await tagRepo.merge(sourceId, targetId);
  await auditService.record({
    action: "tag.merged",
    actor: actorOf(auth),
    entityType: "Tag",
    entityId: targetId,
    before: { name: source.name, slug: source.slug, entries: moved },
    after: { mergedInto: target.slug },
    context,
  });
  return { tag: await get(targetId), movedEntries: moved };
};

export const prune = async (auth: AuthContext, context: RequestContext): Promise<{ deleted: number }> => {
  const slugs = await tagRepo.pruneUnused();
  if (slugs.length > 0) {
    await auditService.record({
      action: "tag.pruned",
      actor: actorOf(auth),
      entityType: "Tag",
      after: { count: slugs.length, slugs: slugs.slice(0, 50).join(",") },
      context,
    });
  }
  return { deleted: slugs.length };
};
