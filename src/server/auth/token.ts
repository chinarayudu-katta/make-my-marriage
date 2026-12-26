import { createHmac, randomBytes } from "node:crypto";

function getPepper(): string {
  const pepper = process.env.AUTH_TOKEN_PEPPER;
  if (!pepper || pepper.length < 32) {
    throw new Error("AUTH_TOKEN_PEPPER must be configured with at least 32 characters.");
  }
  return pepper;
}

export function createOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashAuthToken(token: string): string {
  return createHmac("sha256", getPepper()).update(token).digest("hex");
}
