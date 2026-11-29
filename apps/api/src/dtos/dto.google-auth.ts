import { z } from "zod";

const emptyObject = z.object({}).default({});

export const GoogleStartRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: z.object({
    next: z.string().max(500).optional().describe("Page of the web app to open after login (default /admin)"),
  }),
});
export type GoogleStartRequest = z.infer<typeof GoogleStartRequestSchema>;

/** What Google puts in the callback address. Not strict: Google adds extra parameters, which are dropped. */
export const GoogleCallbackRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: z.object({
    code: z.string().max(2048).optional(),
    state: z.string().max(200).optional(),
    error: z.string().max(200).optional(),
  }),
});
export type GoogleCallbackRequest = z.infer<typeof GoogleCallbackRequestSchema>;

export const AuthProvidersResponseSchema = z.object({
  google: z.boolean().describe("True when 'Log in with Google' is set up"),
});
export type AuthProvidersResponse = z.infer<typeof AuthProvidersResponseSchema>;
