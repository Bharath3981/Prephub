import type { ContentStatus, Difficulty, Kind, TagRef, Visibility } from "@/lib/api/types";

/** Shapes returned by the Management API (admin). Kept in step with the API's Swagger docs. */
export interface CategoryM {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: ContentStatus;
  visibility: Visibility;
  order: number;
  sectionCount: number;
  createdAt: string;
  updatedAt: string;
}
export interface SectionM {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  kind: Kind;
  status: ContentStatus;
  order: number;
  entryCount: number;
  createdAt: string;
  updatedAt: string;
}
export interface EntrySummaryM {
  id: string;
  sectionId: string;
  kind: Kind;
  title: string;
  slug: string;
  difficulty: Difficulty | null;
  status: ContentStatus;
  order: number;
  publishedAt: string | null;
  tags: TagRef[];
  createdAt: string;
  updatedAt: string;
}
export interface EntryDetailM extends EntrySummaryM {
  summary: string | null;
  body: string;
  meta: Record<string, unknown> | null;
  related: { id: string; title: string; slug: string }[];
}
export interface TagM {
  id: string;
  name: string;
  slug: string;
  entryCount: number;
  createdAt: string;
}
export interface UserM {
  id: string;
  email: string;
  name: string;
  status: "ACTIVE" | "DISABLED";
  role: { id: string; name: string };
  lastLoginAt: string | null;
  activeSessions: number;
  createdAt: string;
}
export interface RoleM {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}
export interface PermissionM {
  key: string;
  description: string | null;
}
export interface AuditItem {
  id: string;
  createdAt: string;
  action: string;
  outcome: "SUCCESS" | "FAILURE";
  actor: { id: string; email: string | null; role: string | null } | null;
  entityType: string | null;
  entityId: string | null;
  ip: string | null;
  userAgent: string | null;
  requestId: string | null;
}
export interface AuditDetail extends AuditItem {
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}
export interface JobsStats {
  driver: string;
  startedAt: string;
  registeredJobs: string[];
  jobs: {
    name: string;
    enqueued: number;
    succeeded: number;
    retried: number;
    deadLettered: number;
    running: number;
    lastError: string | null;
    lastFinishedAt: string | null;
  }[];
  deadLetters: { job: string; attempts: number; error: string; at: string }[];
}
export interface SettingM {
  key: string;
  description: string;
  public: boolean;
  value: unknown;
  default: unknown;
  isDefault: boolean;
  updatedAt: string | null;
}
