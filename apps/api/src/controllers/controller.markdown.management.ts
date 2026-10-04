import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  PreviewMarkdownRequestSchema,
  PreviewMarkdownResponse,
} from "../dtos/dto.markdown.management.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { renderMarkdown } from "../utils/util.markdown.js";

/** Lets the admin editor show a live preview using exactly the sanitizer the public site uses. */
export const preview = (
  req: ValidatedRequest<typeof PreviewMarkdownRequestSchema, ApiSuccess<PreviewMarkdownResponse>>,
  res: Response<ApiSuccess<PreviewMarkdownResponse>>,
) => {
  res.json({ success: true, data: { html: renderMarkdown(req.body.markdown) } });
};
