import type { Prisma } from "@prisma/client";
import { SETTINGS, isSettingKey, type SettingKey } from "../config/settings.js";
import type { SettingResponse, UpdateSettingsRequest } from "../dtos/dto.settings.js";
import { ValidationError } from "../errors/error.app.js";
import * as settingsRepo from "../repos/repo.settings.js";
import type { AuthContext } from "../types/type.auth.js";
import { actorOf } from "../utils/util.actor.js";
import * as auditService from "./service.audit.js";
import type { RequestContext } from "./service.audit.js";

/** Every known setting with its current value: the stored one, or the default. */
export const listAll = async (): Promise<SettingResponse[]> => {
  const stored = new Map((await settingsRepo.listAll()).map((row) => [row.key, row]));
  return (Object.keys(SETTINGS) as SettingKey[]).map((key) => {
    const row = stored.get(key);
    return {
      key,
      description: SETTINGS[key].description,
      public: SETTINGS[key].public,
      value: row ? row.value : SETTINGS[key].default,
      default: SETTINGS[key].default,
      isDefault: !row,
      updatedAt: row?.updatedAt.toISOString() ?? null,
    };
  });
};

/** The values the public site may read, as a flat map. */
export const listPublic = async (): Promise<Record<string, unknown>> =>
  Object.fromEntries((await listAll()).filter((s) => s.public).map((s) => [s.key, s.value]));

export const update = async (
  input: UpdateSettingsRequest["body"],
  auth: AuthContext,
  context: RequestContext,
): Promise<SettingResponse[]> => {
  const before = new Map((await listAll()).map((s) => [s.key, s.value]));
  const issues: { path: string; message: string }[] = [];
  const sets: { key: SettingKey; value: Prisma.InputJsonValue }[] = [];
  const resets: SettingKey[] = [];

  for (const [key, raw] of Object.entries(input.values)) {
    if (!isSettingKey(key)) {
      issues.push({ path: `body.values.${key}`, message: "unknown setting" });
    } else if (raw === null) {
      resets.push(key); // null = go back to the default
    } else {
      const parsed = SETTINGS[key].schema.safeParse(raw);
      if (parsed.success) sets.push({ key, value: parsed.data as Prisma.InputJsonValue });
      else parsed.error.issues.forEach((i) => issues.push({ path: ["body", "values", key, ...i.path].join("."), message: i.message }));
    }
  }
  if (issues.length > 0) throw new ValidationError("Validation failed", issues);

  await settingsRepo.apply(sets, resets, auth.userId);
  const after = await listAll();

  // Audit only what really changed, as readable JSON text.
  const changedBefore: Record<string, string> = {};
  const changedAfter: Record<string, string> = {};
  for (const s of after) {
    if (JSON.stringify(before.get(s.key)) !== JSON.stringify(s.value)) {
      changedBefore[s.key] = JSON.stringify(before.get(s.key));
      changedAfter[s.key] = JSON.stringify(s.value);
    }
  }
  if (Object.keys(changedAfter).length > 0) {
    await auditService.record({
      action: "settings.updated",
      actor: actorOf(auth),
      entityType: "Settings",
      before: changedBefore,
      after: changedAfter,
      context,
    });
  }
  return after;
};
