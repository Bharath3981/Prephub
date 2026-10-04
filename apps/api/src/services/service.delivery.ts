import type {
  ListDeliveryEntriesRequest,
  ListDeliveryQuestionsRequest,
} from "../dtos/dto.delivery.js";
import { NotFoundError } from "../errors/error.app.js";
import * as deliveryRepo from "../repos/repo.delivery.js";
import type { Viewer } from "../repos/repo.delivery.js";
import { escapeHtml } from "../utils/util.html.js";

/**
 * Hidden content (draft, wrong visibility, or just missing) always becomes the same 404, so a
 * reader cannot tell "exists but you cannot see it" from "does not exist".
 */
export const listCategories = (viewer: Viewer) => deliveryRepo.listCategories(viewer);

export const getCategory = async (slug: string, viewer: Viewer) => {
  const category = await deliveryRepo.findCategory(slug, viewer);
  if (!category) throw new NotFoundError("Category not found");
  return category;
};

export const listEntries = async (
  categorySlug: string,
  sectionSlug: string,
  query: ListDeliveryEntriesRequest["query"],
  viewer: Viewer,
) => {
  const section = await deliveryRepo.findSection(categorySlug, sectionSlug, viewer);
  if (!section) throw new NotFoundError("Section not found");
  return deliveryRepo.listEntries(section.id, viewer, query);
};

export const getEntry = async (categorySlug: string, sectionSlug: string, entrySlug: string, viewer: Viewer) => {
  const entry = await deliveryRepo.findEntry(categorySlug, sectionSlug, entrySlug, viewer);
  if (!entry) throw new NotFoundError("Entry not found");
  return entry;
};

export const listQuestions = (query: ListDeliveryQuestionsRequest["query"], viewer: Viewer) =>
  deliveryRepo.listQuestions(viewer, query);

export const listTags = async (page: number, limit: number, viewer: Viewer) => {
  const all = await deliveryRepo.listVisibleTags(viewer);
  return { rows: all.slice((page - 1) * limit, page * limit), total: all.length };
};

export const getTag = async (slug: string, page: number, limit: number, viewer: Viewer) => {
  const tag = await deliveryRepo.findVisibleTag(slug, viewer);
  if (!tag) throw new NotFoundError("Tag not found");
  const { rows, total } = await deliveryRepo.listEntriesByTag(tag.id, viewer, page, limit);
  return { tag, rows, total };
};

/** Matching is done by the database and capped; the cap keeps a very broad query cheap. */
const MAX_CANDIDATES = 500;

export const search = async (q: string, page: number, limit: number, viewer: Viewer) => {
  const candidates = await deliveryRepo.searchCandidates(q, MAX_CANDIDATES);
  if (candidates.length === 0) return { rows: [], total: 0, snippets: new Map<string, string>() };

  // Keep only what this reader may see, in the database's relevance order.
  const visible = new Map(
    (await deliveryRepo.findVisibleByIds(candidates.map((c) => c.id), viewer)).map((e) => [e.id, e]),
  );
  const ranked = candidates.flatMap((c) => {
    const entry = visible.get(c.id);
    return entry ? [entry] : [];
  });

  const rows = ranked.slice((page - 1) * limit, page * limit);
  const snippets = new Map<string, string>();
  if (rows.length > 0) {
    for (const s of await deliveryRepo.searchSnippets(rows.map((r) => r.id), q)) {
      // The excerpt is raw Markdown: drop the formatting symbols so it reads as plain text, then
      // escape everything, and only then turn the [[ ]] markers (which escaping leaves alone)
      // into <mark> tags.
      const plain = s.snippet.replace(/```[a-z]*/gi, " ").replace(/[*`#>|]/g, " ").replace(/\s+/g, " ").trim();
      snippets.set(s.id, escapeHtml(plain).replaceAll("[[", "<mark>").replaceAll("]]", "</mark>"));
    }
  }
  return { rows, total: ranked.length, snippets };
};
