import type { Prisma } from "@prisma/client";
import { ENTRY_META_SCHEMAS, KINDS_WITH_DIFFICULTY } from "../config/entry-kinds.js";
import type {
  CreateEntryRequest,
  ListEntriesRequest,
  UpdateEntryRequest,
} from "../dtos/dto.entry.management.js";
import { NotFoundError, ValidationError } from "../errors/error.app.js";
import * as entryRepo from "../repos/repo.entry.js";
import type { EntryEntity, TagInput } from "../repos/repo.entry.js";
import * as sectionRepo from "../repos/repo.section.js";
import { withTransaction } from "../repos/repo.transaction.js";
import type { Db } from "../repos/repo.transaction.js";
import type { AuthContext } from "../types/type.auth.js";
import { slugify } from "../utils/util.slugify.js";
import * as auditService from "./service.audit.js";
import { withAudit } from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });

const issue = (path: string, message: string) =>
  new ValidationError("Validation failed", [{ path, message }]);

/** What goes in the audit log: no Markdown body (it can be huge); its length instead. */
const snapshot = (e: EntryEntity) => ({
  title: e.title,
  slug: e.slug,
  summary: e.summary,
  difficulty: e.difficulty,
  status: e.status,
  order: e.order,
  bodyLength: e.body.length,
  tags: e.tags.map((t) => t.slug).join(","),
  related: e.related.map((r) => r.id).join(","),
  meta: e.meta ? JSON.stringify(e.meta) : null,
});

/** "Event Loop" and "event-loop" are one tag; duplicates are dropped, first spelling wins. */
const toTagInputs = (names: string[]): TagInput[] => {
  const bySlug = new Map<string, TagInput>();
  names.forEach((name, i) => {
    const slug = slugify(name);
    if (!slug) throw issue(`body.tags.${i}`, `"${name}" cannot be turned into a tag`);
    if (!bySlug.has(slug)) bySlug.set(slug, { name: name.trim(), slug });
  });
  return [...bySlug.values()];
};

/** meta must match the schema registered for the entry's kind. */
const parseMeta = (kind: string, meta: Record<string, unknown>): Prisma.InputJsonObject => {
  const schema = ENTRY_META_SCHEMAS[kind as keyof typeof ENTRY_META_SCHEMAS];
  const result = schema.safeParse(meta);
  if (!result.success) {
    throw new ValidationError(
      "Validation failed",
      result.error.issues.map((i) => ({ path: ["body", "meta", ...i.path].join("."), message: i.message })),
    );
  }
  return result.data as Prisma.InputJsonObject;
};

/**
 * The `meta` to save on an update. A client replaces only the fields this kind's schema owns (`null` clears them).
 * Anything else stored there, such as a study checklist written by the seed, cannot be edited through the API, so an
 * update must keep it: replacing the whole value would silently delete it.
 */
const updatedMeta = (kind: string, stored: unknown, incoming: Record<string, unknown> | null): Prisma.InputJsonObject | null => {
  const owned = ENTRY_META_SCHEMAS[kind as keyof typeof ENTRY_META_SCHEMAS].shape;
  const kept = Object.entries((stored ?? {}) as Prisma.JsonObject).filter(([key]) => !Object.hasOwn(owned, key));
  if (incoming === null && kept.length === 0) return null;
  return { ...Object.fromEntries(kept), ...(incoming && parseMeta(kind, incoming)) } as Prisma.InputJsonObject;
};

const assertDifficulty = (kind: string, difficulty: string | null | undefined) => {
  if (difficulty && !KINDS_WITH_DIFFICULTY.has(kind)) {
    throw issue("body.difficulty", `difficulty is only for QUESTION entries, this one is ${kind}`);
  }
};

const assertRelated = async (ids: string[], selfId?: string, db?: Db) => {
  if (selfId && ids.includes(selfId)) throw issue("body.relatedIds", "an entry cannot be related to itself");
  if (ids.length > 0 && (await entryRepo.countExisting(ids, db)) !== ids.length) {
    throw issue("body.relatedIds", "contains an unknown entry id");
  }
};

export const list = async (sectionId: string, query: ListEntriesRequest["query"]) => {
  if (!(await sectionRepo.findById(sectionId))) throw new NotFoundError("Section not found");
  return entryRepo.list(sectionId, query);
};

export const get = async (id: string, db?: Db): Promise<EntryEntity> => {
  const entry = await entryRepo.findById(id, db);
  if (!entry) throw new NotFoundError("Entry not found");
  return entry;
};

// create, update and remove: plain business logic that takes a database client first.
// `withAudit` adds the audit record, and `withTransaction` makes the change and its audit
// record one transaction (both are saved, or neither).

const createEntry = async (
  db: Db,
  sectionId: string,
  input: CreateEntryRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<EntryEntity> => {
  const section = await sectionRepo.findById(sectionId, db);
  if (!section) throw new NotFoundError("Section not found");

  assertDifficulty(section.kind, input.difficulty);
  const meta = input.meta ? parseMeta(section.kind, input.meta) : undefined;
  await assertRelated(input.relatedIds, undefined, db);

  return entryRepo.create(
    {
      sectionId,
      kind: section.kind, // copied from the section; never taken from the client
      title: input.title,
      slug: input.slug,
      summary: input.summary ?? null,
      body: input.body,
      difficulty: input.difficulty ?? null,
      meta,
      order: await entryRepo.nextOrder(sectionId, db),
    },
    toTagInputs(input.tags),
    input.relatedIds,
    db,
  );
};

export const create = withTransaction(
  withAudit(createEntry, {
    action: "entry.created",
    entityType: "Entry",
    entityId: (_args, entry) => entry.id,
    after: (_args, entry) => snapshot(entry),
  }),
);

const updateEntry = async (
  db: Db,
  id: string,
  patch: UpdateEntryRequest["body"],
  _auth: AuthContext,
  _context: RequestContext,
): Promise<EntryEntity> => {
  const current = await get(id, db);

  assertDifficulty(current.kind, patch.difficulty);
  // Not sent = leave it alone.
  const meta = patch.meta === undefined ? undefined : updatedMeta(current.kind, current.meta, patch.meta);
  if (patch.relatedIds) await assertRelated(patch.relatedIds, id, db);

  return entryRepo.update(
    id,
    {
      title: patch.title,
      slug: patch.slug,
      summary: patch.summary,
      body: patch.body,
      difficulty: patch.difficulty,
      meta,
    },
    patch.tags ? toTagInputs(patch.tags) : undefined,
    patch.relatedIds,
    db,
  );
};

export const update = withTransaction(
  withAudit(updateEntry, {
    action: "entry.updated",
    entityType: "Entry",
    entityId: ([id]) => id,
    // What the user asked to change; the Markdown body (it can be huge) is logged as its length.
    after: ([, patch]) => {
      const { body, ...rest } = patch;
      return (body === undefined ? rest : { ...rest, bodyLength: body.length }) as Prisma.InputJsonObject;
    },
  }),
);

/** Publish and unpublish are idempotent: repeating them changes nothing and is not an error. */
export const setStatus = async (
  id: string,
  status: "DRAFT" | "PUBLISHED",
  auth: AuthContext,
  context: RequestContext,
): Promise<EntryEntity> => {
  const current = await get(id);
  if (current.status === status) return current;

  const updated = await entryRepo.setStatus(id, status, current.publishedAt);
  await auditService.record({
    action: status === "PUBLISHED" ? "entry.published" : "entry.unpublished",
    actor: actorOf(auth),
    entityType: "Entry",
    entityId: id,
    before: { status: current.status },
    after: { status },
    context,
  });
  return updated;
};

const removeEntry = async (
  db: Db,
  id: string,
  _auth: AuthContext,
  _context: RequestContext,
): Promise<{ id: string }> => {
  await get(id, db);
  await entryRepo.remove(id, db);
  return { id };
};

export const remove = withTransaction(
  withAudit(removeEntry, {
    action: "entry.deleted",
    entityType: "Entry",
    entityId: ([id]) => id,
    // The one extra read: the row is gone after the delete, so keep its values first.
    before: async (db, [id]) => {
      const entry = await entryRepo.findById(id, db);
      return entry ? snapshot(entry) : undefined;
    },
  }),
);

export const reorder = async (
  sectionId: string,
  ids: string[],
  auth: AuthContext,
  context: RequestContext,
): Promise<void> => {
  if (!(await sectionRepo.findById(sectionId))) throw new NotFoundError("Section not found");

  const [inSection, total] = await Promise.all([
    entryRepo.countInSection(sectionId, ids),
    entryRepo.countBySection(sectionId),
  ]);
  if (inSection !== ids.length) throw issue("body.ids", "contains an id that is not an entry of this section");
  if (ids.length !== total) throw issue("body.ids", "must list every entry of the section exactly once");

  await entryRepo.reorder(ids);
  await auditService.record({
    action: "entry.reordered",
    actor: actorOf(auth),
    entityType: "Section",
    entityId: sectionId,
    after: { ids },
    context,
  });
};

