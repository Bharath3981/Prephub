import type { TagManagementResponse } from "../dtos/dto.tag.management.js";
import type { TagEntity } from "../repos/repo.tag.js";

export const toTagManagement = (tag: TagEntity): TagManagementResponse => ({
  id: tag.id,
  name: tag.name,
  slug: tag.slug,
  entryCount: tag._count.entries,
  createdAt: tag.createdAt.toISOString(),
});
