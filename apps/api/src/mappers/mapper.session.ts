import type { Session } from "@prisma/client";
import type { SessionResponse } from "../dtos/dto.auth.js";

export const toSessionResponse = (session: Session, currentSessionId: string): SessionResponse => ({
  id: session.id,
  userAgent: session.userAgent,
  ipAddress: session.ipAddress,
  createdAt: session.createdAt.toISOString(),
  lastUsedAt: session.lastUsedAt.toISOString(),
  expiresAt: session.expiresAt.toISOString(),
  current: session.id === currentSessionId,
});
