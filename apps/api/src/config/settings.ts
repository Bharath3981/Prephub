import { z } from "zod";

/**
 * Registry of site settings: which keys exist, their type, default and whether the public site may
 * read them. The database only stores values an admin changed (a missing row = the default), so a
 * new setting is one entry here, with no migration.
 */
interface SettingDefinition {
  schema: z.ZodTypeAny;
  default: unknown;
  /** Shown to everyone through the public API (never put anything private here). */
  public: boolean;
  description: string;
}

export const SETTINGS = {
  "site.name": {
    schema: z.string().trim().min(1).max(60),
    default: "PrepHub",
    public: true,
    description: "Name shown in the header and page titles",
  },
  "site.tagline": {
    schema: z.string().trim().max(160),
    default: "Interview preparation, one concept at a time",
    public: true,
    description: "Short line under the name on the home page",
  },
  "site.announcement": {
    schema: z
      .object({
        enabled: z.boolean(),
        message: z.string().trim().max(300),
        level: z.enum(["info", "warning"]),
      })
      .strict(),
    default: { enabled: false, message: "", level: "info" },
    public: true,
    description: "Banner shown at the top of every public page",
  },
  "site.contactEmail": {
    schema: z.union([z.string().email().max(254), z.literal("")]),
    default: "",
    public: true,
    description: "Contact address shown in the footer (empty hides it)",
  },
  "home.featuredCategories": {
    schema: z.number().int().min(1).max(24),
    default: 6,
    public: true,
    description: "How many categories the home page highlights",
  },
  "admin.internalNote": {
    schema: z.string().trim().max(500),
    default: "",
    public: false,
    description: "A note for staff only; never exposed by the public API",
  },
} as const satisfies Record<string, SettingDefinition>;

export type SettingKey = keyof typeof SETTINGS;

export const isSettingKey = (key: string): key is SettingKey => Object.hasOwn(SETTINGS, key);
