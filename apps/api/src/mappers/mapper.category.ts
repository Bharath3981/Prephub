import type { CategoryManagementResponse } from "../dtos/dto.category.management.js";
import type { CategoryEntity } from "../repos/repo.category.js";

export const toCategoryManagement = (category: CategoryEntity): CategoryManagementResponse => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  description: category.description,
  status: category.status,
  visibility: category.visibility,
  order: category.order,
  sectionCount: category._count.sections,
  createdAt: category.createdAt.toISOString(),
  updatedAt: category.updatedAt.toISOString(),
});
