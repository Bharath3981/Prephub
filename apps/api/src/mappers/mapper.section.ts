import type { SectionManagementResponse } from "../dtos/dto.section.management.js";
import type { SectionEntity } from "../repos/repo.section.js";

export const toSectionManagement = (section: SectionEntity): SectionManagementResponse => ({
  id: section.id,
  categoryId: section.categoryId,
  name: section.name,
  slug: section.slug,
  description: section.description,
  kind: section.kind,
  status: section.status,
  order: section.order,
  entryCount: section._count.entries,
  createdAt: section.createdAt.toISOString(),
  updatedAt: section.updatedAt.toISOString(),
});
