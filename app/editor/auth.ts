import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Temporary demo credentials. Keep this module server-only; change both values
// before exposing the editor on a public deployment.
const EDITOR_PASSWORD = "pass1234";
const COOKIE_SECRET = "d1ab831bdfc2b90f3de36b2072a2c46561b7de0d3e609b2c0787c1eb9041ca7b";

export const EDITOR_COOKIE = "panna_editor_session";
export const SESSION_AGE = 60 * 60 * 8;

export function validPassword(candidate: string): boolean {
  const actual = Buffer.from(EDITOR_PASSWORD);
  const supplied = Buffer.from(candidate);
  return actual.length === supplied.length && timingSafeEqual(actual, supplied);
}

export function sessionToken(): string {
  return createHmac("sha256", COOKIE_SECRET).update("panna-editor-v1").digest("hex");
}

export function validSession(candidate: string | undefined): boolean {
  if (!candidate) return false;
  const actual = Buffer.from(sessionToken());
  const supplied = Buffer.from(candidate);
  return actual.length === supplied.length && timingSafeEqual(actual, supplied);
}
