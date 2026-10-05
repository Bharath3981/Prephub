/**
 * The shapes the API returns. This app keeps its own copy (no shared package with the API) so
 * it can be deployed and versioned separately; keep it in step with the API's Swagger docs.
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface CursorMeta {
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
}
export interface ApiSuccess<T, M = PaginationMeta> {
  success: true;
  data: T;
  meta?: M;
}

export type Kind = "CONCEPT" | "QUESTION" | "EXAMPLE";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type ContentStatus = "DRAFT" | "PUBLISHED";
export type Visibility = "PUBLIC" | "AUTHENTICATED" | "ROLES" | "DRAFT";

export interface TagRef {
  name: string;
  slug: string;
}

// ------------------------------------------------------------------ public (delivery)
export interface DeliveryCategory {
  name: string;
  slug: string;
  description: string | null;
  sectionCount: number;
}
export interface DeliverySection {
  name: string;
  slug: string;
  description: string | null;
  kind: Kind;
  entryCount: number;
}
export interface DeliveryCategoryDetail extends DeliveryCategory {
  sections: DeliverySection[];
}
export interface DeliveryEntrySummary {
  slug: string;
  title: string;
  summary: string | null;
  kind: Kind;
  difficulty: Difficulty | null;
  tags: TagRef[];
  group: string | null;
  categorySlug: string;
  sectionSlug: string;
  publishedAt: string;
  updatedAt: string;
}
export interface DeliveryEntryDetail extends DeliveryEntrySummary {
  id: string;
  bodyHtml: string;
  meta: Record<string, unknown> | null;
  category: { name: string; slug: string };
  section: { name: string; slug: string; kind: Kind };
  related: { title: string; slug: string; categorySlug: string; sectionSlug: string }[];
}
export interface DeliveryTag extends TagRef {
  entryCount: number;
}
export interface SearchResult extends DeliveryEntrySummary {
  snippet: string;
}
export interface PublicSettings {
  "site.name": string;
  "site.tagline": string;
  "site.announcement": { enabled: boolean; message: string; level: "info" | "warning" };
  "site.contactEmail": string;
  "home.featuredCategories": number;
}

// ------------------------------------------------------------------ auth
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
}
export interface SessionInfo {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
}
