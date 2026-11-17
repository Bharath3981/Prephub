import type { Request, Response } from "express";
import type { DiscoveryDocument, JwksResponse } from "../dtos/dto.discovery.js";
import * as discoveryService from "../services/service.discovery.js";

// These two pages are public and the same for everybody, so (unlike the rest of this server) they may be cached for a
// few minutes. Short, because the key changes whenever the server restarts.
const PUBLIC_CACHE = "public, max-age=300";

// GET /.well-known/openid-configuration
export function configuration(_req: Request, res: Response<DiscoveryDocument>): void {
  res.set("Cache-Control", PUBLIC_CACHE).json(discoveryService.getDiscoveryDocument());
}

// GET /jwks.json
export function jwks(_req: Request, res: Response<JwksResponse>): void {
  res.set("Cache-Control", PUBLIC_CACHE).json(discoveryService.getJwks());
}
