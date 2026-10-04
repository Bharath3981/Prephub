import { z } from "zod";

const emptyObject = z.object({}).default({});

export const SettingSchema = z.object({
  key: z.string(),
  description: z.string(),
  public: z.boolean().describe("Also returned by the public settings endpoint"),
  value: z.unknown(),
  default: z.unknown(),
  isDefault: z.boolean().describe("True when nobody changed it"),
  updatedAt: z.string().nullable().describe("ISO 8601"),
});
export type SettingResponse = z.infer<typeof SettingSchema>;

export const SettingsResponseSchema = z.object({ settings: z.array(SettingSchema) });
export type SettingsResponse = z.infer<typeof SettingsResponseSchema>;

export const GetSettingsRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });

export const UpdateSettingsRequestSchema = z.object({
  body: z
    .object({
      values: z
        .record(z.unknown())
        .refine((values) => Object.keys(values).length > 0, "send at least one setting")
        .describe("setting key -> new value. Send null to go back to the default."),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type UpdateSettingsRequest = z.infer<typeof UpdateSettingsRequestSchema>;

/** What the public site reads: only settings marked public, as a plain key/value map. */
export const PublicSettingsResponseSchema = z.object({ settings: z.record(z.unknown()) });
export type PublicSettingsResponse = z.infer<typeof PublicSettingsResponseSchema>;
export const GetPublicSettingsRequestSchema = GetSettingsRequestSchema;
