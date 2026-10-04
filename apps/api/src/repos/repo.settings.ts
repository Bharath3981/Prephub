import type { Prisma } from "@prisma/client";
import { prisma } from "./repo.client.js";

export const listAll = () => prisma.siteSetting.findMany();

/** Saves changed values and removes the ones being reset to their default, atomically. */
export const apply = (
  sets: { key: string; value: Prisma.InputJsonValue }[],
  resets: string[],
  updatedById: string,
) =>
  prisma.$transaction([
    ...sets.map((s) =>
      prisma.siteSetting.upsert({
        where: { key: s.key },
        update: { value: s.value, updatedById },
        create: { key: s.key, value: s.value, updatedById },
      }),
    ),
    prisma.siteSetting.deleteMany({ where: { key: { in: resets } } }),
  ]);
