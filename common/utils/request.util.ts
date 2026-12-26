import type { Request } from "express";

export function getIssuer(req: Request): string {
  return req.headers.origin || req.headers.host || req.hostname || "";
}