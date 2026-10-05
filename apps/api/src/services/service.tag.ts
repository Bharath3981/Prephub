import type { ListTagsRequest } from "../dtos/dto.tag.management.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors/error.app.js";
import * as tagRepo from "../repos/repo.tag.js";
import type { TagEntity } from "../repos/repo.tag.js";
import type { AuthContext } from "../types/type.auth.js";
import { slugify } from "../utils/util.slugify.js";
import * as auditService from "./service.audit.js";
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

export const get = async (id: string): Promise<TagEntity> => {
  const tag = await tagRepo.findById(id);
  if (!tag) throw new NotFoundError("Tag not found");
  return tag;
};

export const create = async (name: string, auth: AuthContext, context: RequestContext): Promise<TagEntity> => {
  const tag = await tagRepo.create(name, slugFor(name, "body.name"));
  await auditService.record({
    action: "tag.created",
    actor: actorOf(auth),
    entityType: "Tag",
    entityId: tag.id,
    after: { name: tag.name, slug: tag.slug },
    context,
  });
  return tag;
};

export const rename = async (id: string, name: string, auth: AuthContext, context: RequestContext): Promise<TagEntity> => {
  const current = await get(id);
  const slug = slugFor(name, "body.name");
  if (name === current.name && slug === current.slug) return current; // nothing to do

  const updated = await tagRepo.rename(id, name, slug);
  await auditService.record({
    action: "tag.renamed",
    actor: actorOf(auth),
    entityType: "Tag",
    entityId: id,
    before: { name: current.name, slug: current.slug },
    after: { name: updated.name, slug: updated.slug },
    context,
  });
  return updated;
};

export const remove = async (
  id: string,
  options: { force: boolean },
  auth: AuthContext,
  context: RequestContext,
): Promise<{ id: string; detachedFromEntries: number }> => {
  const tag = await get(id);
  const used = tag._count.entries;

  if (used > 0 && !options.force) {
    throw new ConflictError(
      `Tag is used by ${used} entr${used === 1 ? "y" : "ies"}. Merge it into another tag, or repeat with ?force=true to remove it from them.`,
    );
  }

  await tagRepo.remove(id);
  await auditService.record({
    action: "tag.deleted",
    actor: actorOf(auth),
    entityType: "Tag",
    entityId: id,
    before: { name: tag.name, slug: tag.slug, detachedFromEntries: used },
    context,
  });
  return { id, detachedFromEntries: used };
};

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
