import { createHash, randomBytes } from "node:crypto";

const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

/** 32 random bytes as base64url (43 chars). The raw token is shown once; only its digest is stored. */
export function generateQrToken(): string {
  return randomBytes(32).toString("base64url");
}

export function digestQrToken(token: string): Buffer {
  return createHash("sha256").update(token, "utf8").digest();
}

/** Cheap shape check done before any DB lookup. */
export function isWellFormedQrToken(token: unknown): token is string {
  return typeof token === "string" && tokenPattern.test(token);
}
