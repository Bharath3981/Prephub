// Builds valid test data. A test passes only the fields it cares about.
import type { CategoryM, EntryDetailM, RoleM, SectionM, TagM, UserM } from "@/lib/admin/types";
import type { AuthUser } from "@/lib/api/types";

export const makeAuthUser = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: "user-1",
  email: "staff@example.test",
  name: "Test Staff",
  role: "EDITOR",
  permissions: ["admin.access"],
  ...overrides,
});

let sequence = 0;
/** A different id every time, so lists of test data have unique keys. */
const nextId = (prefix: string) => `${prefix}-${++sequence}`;
const WHEN = "2026-03-05T12:00:00.000Z";

export const makeTag = (overrides: Partial<TagM> = {}): TagM => {
  const id = overrides.id ?? nextId("tag");
  return { id, name: `Tag ${id}`, slug: id, entryCount: 0, createdAt: WHEN, ...overrides };
};

export const makeCategory = (overrides: Partial<CategoryM> = {}): CategoryM => {
  const id = overrides.id ?? nextId("category");
  return {
    id, name: `Category ${id}`, slug: id, description: null, status: "DRAFT", visibility: "DRAFT",
    order: 0, sectionCount: 0, createdAt: WHEN, updatedAt: WHEN, ...overrides,
  };
};

export const makeSection = (overrides: Partial<SectionM> = {}): SectionM => {
  const id = overrides.id ?? nextId("section");
  return {
    id, categoryId: "category-1", name: `Section ${id}`, slug: id, description: null, kind: "QUESTION", status: "DRAFT",
    order: 0, entryCount: 0, createdAt: WHEN, updatedAt: WHEN, ...overrides,
  };
};

/** One entry with its body; it is also a valid row of an entry list. */
export const makeEntry = (overrides: Partial<EntryDetailM> = {}): EntryDetailM => {
  const id = overrides.id ?? nextId("entry");
  return {
    id, sectionId: "section-1", kind: "QUESTION", title: `Entry ${id}`, slug: id, difficulty: null, status: "DRAFT",
    order: 0, publishedAt: null, tags: [], createdAt: WHEN, updatedAt: WHEN, summary: null, body: "Some text",
    meta: null, related: [], ...overrides,
  };
};

export const makeUser = (overrides: Partial<UserM> = {}): UserM => {
  const id = overrides.id ?? nextId("person");
  return {
    id, email: `${id}@example.test`, name: `Person ${id}`, status: "ACTIVE", role: { id: "role-editor", name: "EDITOR" },
    lastLoginAt: null, activeSessions: 0, createdAt: WHEN, ...overrides,
  };
};

export const makeRole = (overrides: Partial<RoleM> = {}): RoleM => {
  const id = overrides.id ?? nextId("role");
  return {
    id, name: `ROLE_${sequence}`, description: null, isSystem: false, permissions: ["admin.access"], userCount: 0,
    createdAt: WHEN, updatedAt: WHEN, ...overrides,
  };
};
